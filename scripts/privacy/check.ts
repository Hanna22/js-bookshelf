/**
 * Stops personal information from being published.
 *
 *   npm run privacy               checks every file git would publish
 *   npm run privacy -- --commits  also checks unpushed commits (run by the pre-push hook)
 *
 * The words to guard are in `.private-words`, one per line. Git ignores that file, so
 * GitHub's own run of this check covers the general patterns only.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import sharp from 'sharp';
import { findPersonalInfo } from './detect';

const WORDS_FILE = '.private-words';
const IDENTITY = "J's Bookshelf <noreply@bookshelf.invalid>";
const IMAGE = /\.(?:png|jpe?g|webp|avif|gif|tiff?)$/i;
const DOCUMENT = /\.(?:pdf|docx?|xlsx?|csv|numbers|pages)$/i;

const git = (...args: string[]) =>
  execFileSync('git', args, { encoding: 'utf8', maxBuffer: 512 * 1024 * 1024 });

function readPrivateWords(): string[] {
  if (!existsSync(WORDS_FILE)) {
    if (process.env.CI) return [];
    throw new Error(`${WORDS_FILE} is missing. Create it with one name or detail per line.`);
  }
  return readFileSync(WORDS_FILE, 'utf8')
    .split('\n')
    .map((word) => word.trim())
    .filter(Boolean);
}

async function checkFile(path: string, words: string[]): Promise<string[]> {
  const problems = findPersonalInfo(path, words).map(
    ({ problem }) => `${path}: name has ${problem}`,
  );

  if (DOCUMENT.test(path)) return [...problems, `${path}: documents can carry personal details`];
  if (IMAGE.test(path)) {
    const { exif, xmp, iptc } = await sharp(path).metadata();
    const hidden = exif ?? xmp ?? iptc;
    return hidden
      ? [...problems, `${path}: has hidden photo data, which can include a location`]
      : problems;
  }
  const found = findPersonalInfo(readFileSync(path, 'utf8'), words);
  return [...problems, ...found.map(({ line, problem }) => `${path}:${line}: ${problem}`)];
}

/** History stays public even after a later commit removes something, so every new commit counts. */
function checkCommits(words: string[]): string[] {
  const unpushed = ['HEAD', '--not', '--remotes=origin'];
  const people = git('log', '--format=%h%x09%an <%ae>%x09%cn <%ce>%x09%ad%x09%cd', ...unpushed)
    .split('\n')
    .filter(Boolean)
    .flatMap((entry) => {
      const [hash, author = '', committer = '', ...dates] = entry.split('\t');
      const isNeutral = (who: string) =>
        who === IDENTITY || who.endsWith('@users.noreply.github.com>');
      return [
        ...[author, committer]
          .filter((who) => !isNeutral(who))
          .map((who) => `commit ${hash}: signed as ${who}`),
        ...(dates.every((date) => date.endsWith('+0000'))
          ? []
          : [`commit ${hash}: shows your time zone (commit with: npm run ship)`]),
      ];
    });

  const changes = git('log', '-p', '--no-color', '--format=%s%n%b', ...unpushed);
  const contents = findPersonalInfo(changes, words).map(
    ({ problem }) => `unpushed commits contain ${problem}`,
  );
  return [...new Set([...people, ...contents])];
}

const words = readPrivateWords();
const paths = git('ls-files', '-z', '--cached', '--others', '--exclude-standard')
  .split('\0')
  .filter((path) => path && existsSync(path));

const problems = (await Promise.all(paths.map((path) => checkFile(path, words)))).flat();
if (process.argv.includes('--commits')) problems.push(...checkCommits(words));

if (problems.length > 0) {
  console.error(`Personal information found. Nothing should be published yet:\n`);
  problems.forEach((problem) => console.error(`  ${problem}`));
  process.exit(1);
}
console.log(`Privacy check passed: ${paths.length} files, ${words.length} guarded words.`);

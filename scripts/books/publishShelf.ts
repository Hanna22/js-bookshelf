/** Makes a shared arrangement the one everybody sees: npm run shelf:publish -- "<share link>" */
import { idOf } from '../../src/domain/library';
import { fromHash } from '../../src/domain/shareLink';
import { readLibrary, writeShelves } from './files';

const link = process.argv[2] ?? '';
const hash = link.includes('#') ? link.slice(link.indexOf('#')) : '';
const arrangement = fromHash(hash, readLibrary().map(idOf));

if (arrangement) {
  writeShelves(arrangement);
  console.log(`Saved ${arrangement.flat().length} books on ${arrangement.length} shelves.`);
  console.log('Publish it with: npm run ship -- "Rearrange the shelf"');
} else {
  console.error('That link holds no arrangement. Use Share on the site, and put quotes around it.');
  process.exitCode = 1;
}

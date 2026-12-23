import type { LibraryEntry } from '../../src/domain/library';
import { simplify } from '../../src/domain/text';

const OTHER_PRODUCT =
  /\b(?:summary|summaries|study guide|analysis|workbook|companion|conversation starters|trivia|box(?:ed)? set|collection|bundle|omnibus|\d books?|tie in|screenplay|graphic novel|illustrated edition|sampler|excerpt|abridged|teacher|notes on|review of|biography of|utgava|ausgabe|edicion|edition francaise)\b/;

const mainTitle = (title: string) =>
  simplify(title.replace(/\s*[([].*?[)\]]/g, '').replace(/\s*[:–—].*$/, ''));

const withoutArticle = (title: string) => title.replace(/^(?:the|a|an) /, '');

function sameTitle(wanted: string, found: string): boolean {
  const options = [simplify(found), mainTitle(found)].map(withoutArticle);
  return [simplify(wanted), mainTitle(wanted)]
    .map(withoutArticle)
    .some((title) => title !== '' && options.includes(title));
}

/** Same surname and first initial, because sources differ in how they write first names. */
function sameAuthor(wanted: string, found: string): boolean {
  const wantedNames = simplify(wanted).split(' ');
  const surname = wantedNames.at(-1) ?? '';
  const initial = wantedNames[0]?.[0] ?? '';
  return found.split(/[,;&]| and /).some((person) => {
    const names = simplify(person).split(' ');
    return names.includes(surname) && names.some((name) => name.startsWith(initial));
  });
}

export function isSameBook(
  wanted: Pick<LibraryEntry, 'title' | 'author'>,
  found: { title: string; author: string },
): boolean {
  return (
    !OTHER_PRODUCT.test(simplify(found.title)) &&
    sameTitle(wanted.title, found.title) &&
    sameAuthor(wanted.author, found.author)
  );
}

const COMMON_ENGLISH = new Set('the and of a to in is her his with that for it but'.split(' '));

export function looksEnglish(text: string): boolean {
  const words = simplify(text).split(' ');
  if (words.length < 12) return true;
  return words.filter((word) => COMMON_ENGLISH.has(word)).length / words.length > 0.15;
}

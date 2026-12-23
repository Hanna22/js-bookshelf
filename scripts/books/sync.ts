import { existsSync, readdirSync } from 'node:fs';
import { idOf, type GeneratedBook, type LibraryEntry } from '../../src/domain/library';
import { searchApple } from './apple';
import { cleanBlurb } from './blurb';
import type { Candidate } from './candidate';
import { downloadCover, fingerprintOf, removeCover, useSuppliedCover } from './covers';
import { COVERS, coverPath, readGenerated, readLibrary, writeGenerated } from './files';
import { searchGoogleBooks } from './googleBooks';
import { searchOpenLibrary } from './openLibrary';

const emptyBook = (id: string): GeneratedBook => ({
  id,
  isbn: null,
  pages: null,
  blurb: null,
  blurbSource: null,
  coverSource: null,
  coverSize: null,
  colours: null,
});

const hasSource = (entry: LibraryEntry, book: GeneratedBook) => {
  const cover = entry.cover
    ? book.coverSource === 'supplied' &&
      existsSync(entry.cover) &&
      book.suppliedCover === fingerprintOf(entry.cover)
    : book.coverSource !== null && book.coverSource !== 'supplied';
  return cover && existsSync(coverPath(book.id));
};

const pinnedEditionChanged = (entry: LibraryEntry, book: GeneratedBook) =>
  entry.isbn !== undefined && entry.isbn !== book.isbn;

/** Apple has the best scans, unless a particular edition was asked for. */
const coverOrder = (entry: LibraryEntry, openLibrary: Candidate[], others: Candidate[]) =>
  entry.isbn ? [...openLibrary, ...others] : [...others, ...openLibrary];

function firstBlurb(candidates: Candidate[]): Pick<GeneratedBook, 'blurb' | 'blurbSource'> {
  for (const { blurb: raw, source } of candidates) {
    const blurb = raw ? cleanBlurb(raw) : null;
    if (blurb) return { blurb, blurbSource: source };
  }
  return { blurb: null, blurbSource: null };
}

async function completeBook(entry: LibraryEntry, known: GeneratedBook): Promise<GeneratedBook> {
  const needsCover = !hasSource(entry, known) || pinnedEditionChanged(entry, known);
  const needsBlurb = !known.blurb && !entry.blurb;
  if (!needsCover && !needsBlurb) return known;

  const openLibrary = await searchOpenLibrary(entry);
  const apple = await searchApple(entry);
  const google = apple.length === 0 ? await searchGoogleBooks(entry) : [];
  const all = [...apple, ...openLibrary, ...google];

  const book: GeneratedBook = {
    ...known,
    isbn: entry.isbn ?? known.isbn ?? openLibrary[0]?.isbn ?? google[0]?.isbn ?? null,
    pages: known.pages ?? all.find(({ pages }) => pages)?.pages ?? null,
    ...(needsBlurb ? firstBlurb(all) : {}),
  };
  if (!needsCover) return book;

  const withoutSupplied = { ...book };
  delete withoutSupplied.suppliedCover;
  const cover =
    entry.cover && existsSync(entry.cover)
      ? await useSuppliedCover(book.id, entry.cover)
      : await downloadCover(book.id, coverOrder(entry, openLibrary, [...apple, ...google]));
  if (cover) return { ...withoutSupplied, ...cover };
  removeCover(book.id);
  return { ...withoutSupplied, coverSource: null, coverSize: null, colours: null };
}

function removeOrphans(ids: Set<string>): void {
  if (!existsSync(COVERS)) return;
  readdirSync(COVERS)
    .map((file) => file.replace(/\.webp$/, ''))
    .filter((id) => !ids.has(id))
    .forEach(removeCover);
}

/** Fetches what is missing and deletes what is orphaned. A failed lookup only leaves a gap. */
export async function syncBooks(): Promise<void> {
  const entries = readLibrary();
  const known = new Map(readGenerated().map((book) => [book.id, book]));
  const books: GeneratedBook[] = [];

  for (const entry of entries) {
    const id = idOf(entry);
    const before = known.get(id) ?? emptyBook(id);
    let book = before;
    try {
      book = await completeBook(entry, before);
    } catch (error) {
      console.warn(`${entry.title}: lookup failed (${String(error)})`);
    }
    if (book !== before) {
      const gaps = [!book.coverSource && 'cover', !(book.blurb ?? entry.blurb) && 'blurb'];
      const missing = gaps.filter(Boolean).join(' and ');
      console.log(`${entry.title}: ${missing ? `no ${missing} found yet` : 'done'}`);
    }
    books.push(book);
  }

  writeGenerated(books);
  removeOrphans(new Set(books.map(({ id }) => id)));
  console.log(`${books.length} books are up to date.`);
}

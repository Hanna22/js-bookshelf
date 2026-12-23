import type { LibraryEntry } from '../../src/domain/library';

/** What one source says about one edition of a book. */
export interface Candidate {
  source: 'open-library' | 'apple' | 'google-books';
  title: string;
  author: string;
  coverUrl: string | null;
  blurb: string | null;
  isbn: string | null;
  pages: number | null;
}

/** Looks a book up. Returns only editions of that very book, best first. */
export type Source = (entry: LibraryEntry) => Promise<Candidate[]>;

import type { Book } from './library';
import { simplify } from './text';

/** Ids of the books whose title or author contains every word, or null when nothing is asked. */
export function findBooks(books: Book[], query: string): Set<string> | null {
  const words = simplify(query).split(' ').filter(Boolean);
  if (words.length === 0) return null;
  return new Set(
    books
      .filter((book) => {
        const text = simplify(`${book.title} ${book.author}`);
        return words.every((word) => text.includes(word));
      })
      .map((book) => book.id),
  );
}

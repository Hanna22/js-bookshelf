import { z } from './schema';

export interface ShelvedBook {
  id: string;
  faceOut?: boolean;
}

/** Logical shelves from top to bottom, each with its books from left to right. */
export type Arrangement = ShelvedBook[][];

export interface Place {
  shelf: number;
  index: number;
}

const arrangementSchema = z.array(
  z.array(z.object({ id: z.string(), faceOut: z.boolean().optional() })),
);

export function parseArrangement(json: unknown): Arrangement {
  return arrangementSchema.parse(json);
}

export function findPlace(arrangement: Arrangement, id: string): Place | null {
  for (const [shelf, books] of arrangement.entries()) {
    const index = books.findIndex((book) => book.id === id);
    if (index >= 0) return { shelf, index };
  }
  return null;
}

/** Moves a book. `index` counts the other books on the target shelf. */
export function moveBook(arrangement: Arrangement, id: string, to: Place): Arrangement {
  const book = arrangement.flat().find((item) => item.id === id);
  if (!book) return arrangement;
  const moved = arrangement.map((shelf) => shelf.filter((item) => item.id !== id));
  while (moved.length <= to.shelf) moved.push([]);
  moved[to.shelf]?.splice(to.index, 0, book);
  return moved;
}

export function turnBook(arrangement: Arrangement, id: string): Arrangement {
  return arrangement.map((shelf) =>
    shelf.map((book) => {
      if (book.id !== id) return book;
      return book.faceOut ? { id } : { id, faceOut: true };
    }),
  );
}

export function removeBook(arrangement: Arrangement, id: string): Arrangement {
  return arrangement.map((shelf) => shelf.filter((book) => book.id !== id));
}

/**
 * Makes an arrangement fit the library: leaves out unknown and repeated books, and puts
 * books it does not mention on the emptiest shelf, or on a new one when all are full.
 */
export function fitToLibrary(
  arrangement: Arrangement,
  widths: ReadonlyMap<string, number>,
  shelfWidth: number,
): Arrangement {
  const waiting = new Map(widths);
  const shelves = arrangement.map((shelf) =>
    shelf.filter(({ id }) => {
      const isWaiting = waiting.has(id);
      waiting.delete(id);
      return isWaiting;
    }),
  );
  const used = shelves.map((shelf) =>
    shelf.reduce((sum, { id }) => sum + (widths.get(id) ?? 0), 0),
  );

  for (const [id, width] of waiting) {
    let shelf = used.indexOf(Math.min(...used));
    if (shelf < 0 || (used[shelf] ?? 0) + width > shelfWidth) {
      shelf = shelves.push([]) - 1;
      used.push(0);
    }
    shelves[shelf]?.push({ id });
    used[shelf] = (used[shelf] ?? 0) + width;
  }
  return shelves;
}

export function sameArrangement(a: Arrangement, b: Arrangement): boolean {
  const key = (arrangement: Arrangement) =>
    arrangement.map((shelf) => shelf.map((book) => book.id + (book.faceOut ? '!' : '')).join());
  return key(a).join('|') === key(b).join('|');
}

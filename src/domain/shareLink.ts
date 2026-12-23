import type { Arrangement, ShelvedBook } from './arrangement';
import { hash } from './text';

const VERSION = '1';
const KEY = 'shelf';
const LETTERS = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
const CODE_LENGTH = 4;
const FACE_OUT = '~';
const NEXT_SHELF = '.';
const MOST_SHELVES = 100;

/** Four characters stand for a book id, which keeps links short in a chat. */
export function codeOf(id: string): string {
  let value = hash(`code:${id}`);
  let code = '';
  for (let i = 0; i < CODE_LENGTH; i++) {
    code += LETTERS[value % LETTERS.length];
    value = Math.floor(value / LETTERS.length);
  }
  return code;
}

/** Writes ids and positions, and nothing else, as a URL hash. */
export function toHash(arrangement: Arrangement): string {
  const lastUsed = arrangement.findLastIndex((shelf) => shelf.length > 0);
  const shelves = arrangement
    .slice(0, lastUsed + 1)
    .map((shelf) => shelf.map((book) => (book.faceOut ? FACE_OUT : '') + codeOf(book.id)).join(''));
  return `#${KEY}=${[VERSION, ...shelves].join(NEXT_SHELF)}`;
}

/** Reads a link. Unknown books are left out. Returns null when it holds no arrangement. */
export function fromHash(urlHash: string, ids: Iterable<string>): Arrangement | null {
  const [version, ...shelves] =
    new URLSearchParams(urlHash.replace(/^#/, '')).get(KEY)?.split(NEXT_SHELF) ?? [];
  if (version !== VERSION || shelves.length === 0) return null;

  const idByCode = new Map([...ids].map((id) => [codeOf(id), id]));
  const arrangement = shelves.slice(0, MOST_SHELVES).map((shelf) =>
    [...shelf.matchAll(/(~?)([\dA-Za-z]{4})/g)].flatMap(([, faceOut, code = '']): ShelvedBook[] => {
      const id = idByCode.get(code);
      if (!id) return [];
      return [faceOut ? { id, faceOut: true } : { id }];
    }),
  );
  return arrangement.some((shelf) => shelf.length > 0) ? arrangement : null;
}

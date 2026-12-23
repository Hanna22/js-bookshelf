import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { parseArrangement, type Arrangement } from '../../src/domain/arrangement';
import {
  parseGenerated,
  parseLibrary,
  type GeneratedBook,
  type LibraryEntry,
} from '../../src/domain/library';

export const LIBRARY = 'data/library.json';
const GENERATED = 'data/generated/books.json';
const SHELVES = 'data/shelves.json';
export const COVERS = 'public/covers';

export const coverPath = (id: string) => join(COVERS, `${id}.webp`);

const readJson = (path: string): unknown => JSON.parse(readFileSync(path, 'utf8'));

/** Writes only real changes, so that running a command twice leaves nothing to commit. */
function writeJson(path: string, value: unknown): void {
  const text = `${JSON.stringify(value, null, 2)}\n`;
  if (existsSync(path) && readFileSync(path, 'utf8') === text) return;
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, text);
}

export const readLibrary = () => parseLibrary(readJson(LIBRARY));
export const writeLibrary = (entries: LibraryEntry[]) => writeJson(LIBRARY, entries);

export const readGenerated = () =>
  existsSync(GENERATED) ? parseGenerated(readJson(GENERATED)) : [];
export const writeGenerated = (books: GeneratedBook[]) => writeJson(GENERATED, books);

export const readShelves = () => (existsSync(SHELVES) ? parseArrangement(readJson(SHELVES)) : []);
export const writeShelves = (shelves: Arrangement) => writeJson(SHELVES, shelves);

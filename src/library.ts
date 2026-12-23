import generatedJson from '../data/generated/books.json';
import libraryJson from '../data/library.json';
import shelvesJson from '../data/shelves.json';
import { fitToLibrary, parseArrangement } from './domain/arrangement';
import { shapeOf } from './domain/bookShape';
import { combine, parseGenerated, parseLibrary } from './domain/library';
import { SHELF_WIDTH } from './domain/layout';

export const books = combine(parseLibrary(libraryJson), parseGenerated(generatedJson));

export const booksById = new Map(books.map((book) => [book.id, book]));

export const shapes = new Map(books.map((book) => [book.id, shapeOf(book)]));

const thicknesses = new Map([...shapes].map(([id, shape]) => [id, shape.thickness]));

/** Leaves room for the face-out books and objects that every shelf has. */
const ROOM_FOR_BOOKS = SHELF_WIDTH * 0.62;

export const fitToShelves = (arrangement: Parameters<typeof fitToLibrary>[0]) =>
  fitToLibrary(arrangement, thicknesses, ROOM_FOR_BOOKS);

export const publishedArrangement = fitToShelves(parseArrangement(shelvesJson));

import type { Arrangement, Place, ShelvedBook } from './arrangement';
import type { BookShape } from './bookShape';
import { hash } from './text';

export const SHELF_WIDTH = 1080;
export const OPENING_HEIGHT = 240;
export const PLANK_THICKNESS = 17;
export const PLANK_STEP = OPENING_HEIGHT + PLANK_THICKNESS;

const SIDE = 8;
const BESIDE_COVER = 7;
const BETWEEN_SPINES = 0.8;
const ROOM_TO_LEAN = 30;
/** How much of the free space comes before an object that stands between books. */
const BEFORE_OBJECT = 0.4;

export type PropName = 'lamp' | 'plant' | 'mug';

/** An object standing on a logical shelf, after a number of books. */
export interface ShelfProp {
  name: PropName;
  shelf: number;
  after: number;
  width: number;
}

export interface PlacedBook {
  id: string;
  shelf: number;
  /** Position among the books of its logical shelf. */
  index: number;
  plank: number;
  x: number;
  width: number;
  faceOut: boolean;
  /** Degrees. Negative leans left, against the neighbour. */
  lean: number;
}

export interface PlacedProp {
  name: PropName;
  plank: number;
  x: number;
}

export interface Layout {
  /** The logical shelf that each plank belongs to, from top to bottom. */
  planks: number[];
  books: PlacedBook[];
  props: PlacedProp[];
}

type Item =
  | { kind: 'book'; book: ShelvedBook; index: number; width: number; height: number }
  | { kind: 'prop'; prop: ShelfProp; width: number };

export const widthOf = (book: ShelvedBook, shape: BookShape) =>
  book.faceOut ? shape.coverWidth + BESIDE_COVER * 2 : shape.thickness + BETWEEN_SPINES;

function itemsOf(
  books: ShelvedBook[],
  props: ShelfProp[],
  shapes: ReadonlyMap<string, BookShape>,
): Item[] {
  const items: Item[] = [];
  const addProps = (after: number) =>
    props
      .filter((prop) => Math.min(prop.after, books.length) === after)
      .forEach((prop) => items.push({ kind: 'prop', prop, width: prop.width }));

  addProps(0);
  books.forEach((book, index) => {
    const shape = shapes.get(book.id);
    if (shape) {
      items.push({ kind: 'book', book, index, width: widthOf(book, shape), height: shape.height });
    }
    addProps(index + 1);
  });
  return items;
}

/** Breaks a logical shelf into planks, like words into lines. */
function fill(items: Item[], width: number): Item[][] {
  const rows: Item[][] = [[]];
  let used = 0;
  for (const item of items) {
    if (used + item.width > width && used > 0) {
      rows.push([]);
      used = 0;
    }
    rows.at(-1)?.push(item);
    used += item.width;
  }
  return rows;
}

/** Uses as few planks as possible, and shares the books evenly so that none stands alone. */
function wrap(items: Item[], width: number): Item[][] {
  let best = fill(items, width);
  if (best.length === 1) return best;
  for (let narrower = width - 10; narrower > width / 2; narrower -= 10) {
    const rows = fill(items, narrower);
    if (rows.length > best.length) break;
    best = rows;
  }
  return best;
}

/** Free space goes next to an object when there is one, and otherwise to the end of the plank. */
function gapIndex(row: Item[]): number {
  const prop = row.findIndex((item) => item.kind === 'prop');
  if (prop < 0 || prop === 0) return row.length;
  return prop;
}

function leaningOf(item: Item, before: Item | undefined, free: number) {
  const upright = { lean: 0, shift: 0 };
  if (item.kind !== 'book' || before?.kind !== 'book') return upright;
  if (item.book.faceOut || before.book.faceOut || free < ROOM_TO_LEAN) return upright;
  const degrees = 3.5 + (hash(`lean:${item.book.id}`) % 40) / 10;
  const slope = Math.tan((degrees * Math.PI) / 180);
  return { lean: -degrees, shift: Math.min(item.height, before.height) * slope };
}

export function layOut(
  arrangement: Arrangement,
  shapes: ReadonlyMap<string, BookShape>,
  props: ShelfProp[],
  plankWidth: number,
): Layout {
  const layout: Layout = { planks: [], books: [], props: [] };
  const usable = plankWidth - SIDE * 2;

  arrangement.forEach((shelved, shelf) => {
    const items = itemsOf(
      shelved,
      props.filter((prop) => prop.shelf === shelf),
      shapes,
    );
    for (const row of wrap(items, usable)) {
      const plank = layout.planks.push(shelf) - 1;
      const free = usable - row.reduce((sum, item) => sum + item.width, 0);
      const gap = gapIndex(row);
      const before = gap < row.length - 1 ? BEFORE_OBJECT : 1;
      let x = SIDE;

      row.forEach((item, i) => {
        if (i === gap) x += free * before;
        if (i === gap + 1) x += free * (1 - before);
        if (item.kind === 'prop') {
          layout.props.push({ name: item.prop.name, plank, x });
          x += item.width;
          return;
        }
        const { lean, shift } =
          i === gap - 1 ? leaningOf(item, row[i - 1], free) : { lean: 0, shift: 0 };
        const margin = item.book.faceOut ? BESIDE_COVER : 0;
        layout.books.push({
          id: item.book.id,
          shelf,
          index: item.index,
          plank,
          x: x + shift + margin,
          width: item.width - margin * 2,
          faceOut: item.book.faceOut === true,
          lean,
        });
        x += item.width;
      });
    }
  });
  return layout;
}

/** Where a book lands when it is let go at `x` on a plank. `layout` leaves that book out. */
export function placeAt(layout: Layout, plank: number, x: number): Place {
  const row = Math.min(Math.max(plank, 0), layout.planks.length - 1);
  const shelf = layout.planks[row] ?? 0;
  const onPlank = layout.books.filter((book) => book.plank === row);
  const next = onPlank.find((book) => x < book.x + book.width / 2);
  if (next) return { shelf, index: next.index };
  const last = onPlank.at(-1);
  if (last) return { shelf, index: last.index + 1 };
  const before = layout.books.filter((book) => book.shelf === shelf && book.plank < row);
  return { shelf, index: before.length };
}

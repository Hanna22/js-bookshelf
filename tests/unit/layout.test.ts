import { describe, expect, it } from 'vitest';
import type { Arrangement } from '../../src/domain/arrangement';
import { shapeOf } from '../../src/domain/bookShape';
import { contrast } from '../../src/domain/colour';
import { layOut, placeAt, type ShelfProp } from '../../src/domain/layout';
import type { Book } from '../../src/domain/library';
import { findBooks } from '../../src/domain/search';
import { books, publishedArrangement, shapes as realShapes } from '../../src/library';

const bookNamed = (title: string, extra: Partial<Book> = {}): Book => ({
  id: title.toLowerCase(),
  title,
  author: 'Zoë Müller',
  seriesNumber: null,
  rating: null,
  comment: null,
  blurb: null,
  pages: 300,
  cover: null,
  colours: null,
  ...extra,
});

const ids = Array.from({ length: 30 }, (_, i) => `book-${i}`);
const shapes = new Map(ids.map((id) => [id, shapeOf(bookNamed(id))]));
const shelf = (count: number): Arrangement => [ids.slice(0, count).map((id) => ({ id }))];
const lamp: ShelfProp = { name: 'lamp', shelf: 0, after: Infinity, width: 120 };

describe('layOut', () => {
  it('keeps every book on a plank without overlaps', () => {
    for (const width of [340, 700, 1080]) {
      const { books: placed } = layOut(shelf(30), shapes, [lamp], width);
      expect(placed).toHaveLength(30);
      placed.forEach((book, i) => {
        expect(book.x).toBeGreaterThanOrEqual(0);
        expect(book.x + book.width).toBeLessThanOrEqual(width);
        const next = placed[i + 1];
        if (next?.plank === book.plank && next.lean === 0) {
          expect(next.x).toBeGreaterThanOrEqual(book.x + book.width);
        }
      });
    }
  });

  it('wraps one logical shelf onto more planks on a narrow screen, never a lone book', () => {
    const { planks, books: placed } = layOut(shelf(10), shapes, [], 340);
    expect(planks).toEqual([0, 0]);
    expect(placed.filter(({ plank }) => plank === 1).length).toBeGreaterThan(2);
  });

  it('puts the free space before an object at the end, also when one stands at the start', () => {
    const plant: ShelfProp = { name: 'plant', shelf: 0, after: 0, width: 110 };
    const cat: ShelfProp = { name: 'cat', shelf: 0, after: Infinity, width: 178 };
    const { props } = layOut(shelf(5), shapes, [plant, cat], 1080);
    expect(props.map(({ x }) => Math.round(x))).toEqual([8, 1080 - 8 - 178]);
  });

  it('keeps an empty shelf', () => {
    expect(layOut([[], ...shelf(1)], shapes, [], 1080).planks).toEqual([0, 1]);
  });

  it('lets the last book lean when there is space', () => {
    const { books: placed } = layOut(shelf(5), shapes, [], 1080);
    expect(placed.map(({ lean }) => lean < 0)).toEqual([false, false, false, false, true]);
  });
});

describe('placeAt', () => {
  const layout = layOut([...shelf(4), []], shapes, [], 1080);

  it('finds the gap nearest to the pointer', () => {
    const third = layout.books[2];
    expect(placeAt(layout, 0, -50)).toEqual({ shelf: 0, index: 0 });
    expect(placeAt(layout, 0, (third?.x ?? 0) + 1)).toEqual({ shelf: 0, index: 2 });
    expect(placeAt(layout, 0, 5000)).toEqual({ shelf: 0, index: 4 });
    expect(placeAt(layout, 9, 40)).toEqual({ shelf: 1, index: 0 });
  });
});

describe('shapeOf', () => {
  it('makes longer books thicker', () => {
    const thin = shapeOf(bookNamed('Emma', { pages: 120 }));
    const thick = shapeOf(bookNamed('Emma', { pages: 800 }));
    expect(thick.thickness).toBeGreaterThan(thin.thickness * 1.5);
  });

  it('gives a book without a cover readable cloth', () => {
    const shape = shapeOf(bookNamed('Emma'));
    expect(shape.material).toBe('cloth');
    expect(contrast(shape.background, shape.text)).toBeGreaterThan(4.5);
  });
});

describe('the published shelf', () => {
  it('has readable lettering on every spine', () => {
    for (const { id, background, text, accent, onAccent } of realShapes.values()) {
      expect(contrast(background, text), id).toBeGreaterThanOrEqual(4.5);
      expect(contrast(accent, onAccent), id).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('holds every book once', () => {
    const shelved = publishedArrangement.flat().map(({ id }) => id);
    expect(shelved.toSorted()).toEqual(books.map(({ id }) => id).toSorted());
  });

  it('has no neighbours with the same lettering and design', () => {
    for (const row of publishedArrangement) {
      const looks = row.map(({ id, faceOut }) => {
        const shape = realShapes.get(id);
        return faceOut ? id : `${shape?.typeface} ${shape?.design}`;
      });
      looks.slice(1).forEach((look, i) => expect(look).not.toBe(looks[i]));
    }
  });
});

describe('findBooks', () => {
  const list = [bookNamed('Emma & Co'), bookNamed('Persuasion')];

  it('ignores accents, case and punctuation, and needs every word', () => {
    expect([...(findBooks(list, 'zoe MULLER emma and') ?? [])]).toEqual(['emma & co']);
    expect(findBooks(list, 'xyz')?.size).toBe(0);
    expect(findBooks(list, '  ')).toBeNull();
  });
});

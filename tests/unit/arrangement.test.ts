import { describe, expect, it } from 'vitest';
import {
  fitToLibrary,
  moveBook,
  sameArrangement,
  turnBook,
  type Arrangement,
} from '../../src/domain/arrangement';
import { codeOf, fromHash, toHash } from '../../src/domain/shareLink';

const shelves: Arrangement = [[{ id: 'a' }, { id: 'b', faceOut: true }], [{ id: 'c' }]];
const idsOf = (arrangement: Arrangement) => arrangement.map((shelf) => shelf.map(({ id }) => id));

describe('moveBook', () => {
  it('moves within a shelf, between shelves and to a new shelf', () => {
    expect(idsOf(moveBook(shelves, 'a', { shelf: 0, index: 1 }))).toEqual([['b', 'a'], ['c']]);
    expect(idsOf(moveBook(shelves, 'a', { shelf: 1, index: 0 }))).toEqual([['b'], ['a', 'c']]);
    expect(idsOf(moveBook(shelves, 'c', { shelf: 2, index: 0 }))).toEqual([['a', 'b'], [], ['c']]);
  });

  it('keeps the way a book faces and leaves the original alone', () => {
    expect(moveBook(shelves, 'b', { shelf: 1, index: 1 })[1]?.[1]).toEqual({
      id: 'b',
      faceOut: true,
    });
    expect(idsOf(shelves)).toEqual([['a', 'b'], ['c']]);
  });

  it('ignores an unknown book', () => {
    expect(moveBook(shelves, 'x', { shelf: 0, index: 0 })).toBe(shelves);
  });
});

it('turnBook turns a book there and back', () => {
  expect(turnBook(shelves, 'a')[0]?.[0]).toEqual({ id: 'a', faceOut: true });
  expect(sameArrangement(turnBook(turnBook(shelves, 'a'), 'a'), shelves)).toBe(true);
});

describe('fitToLibrary', () => {
  const widths = new Map(['a', 'b', 'c', 'd', 'e'].map((id) => [id, 40]));

  it('drops unknown and repeated books and shelves the missing ones where there is room', () => {
    const old = [
      [{ id: 'a' }, { id: 'gone' }, { id: 'b' }],
      [{ id: 'c' }, { id: 'a' }],
    ];
    expect(idsOf(fitToLibrary(old, widths, 120))).toEqual([
      ['a', 'b', 'e'],
      ['c', 'd'],
    ]);
  });

  it('adds shelves when all are full', () => {
    expect(idsOf(fitToLibrary([], widths, 80))).toEqual([['a', 'b'], ['c', 'd'], ['e']]);
  });
});

describe('share links', () => {
  const ids = ['a', 'b', 'c'];

  it('bring back the same arrangement, with empty shelves in between', () => {
    const arrangement = [...shelves, [], [{ id: 'd' }]];
    expect(fromHash(toHash(arrangement), [...ids, 'd'])).toEqual(arrangement);
  });

  it('ignore books that no longer exist', () => {
    expect(fromHash(toHash(shelves), ['a', 'c'])).toEqual([[{ id: 'a' }], [{ id: 'c' }]]);
  });

  it('stay under 2,000 characters with 100 books', () => {
    const many = Array.from({ length: 100 }, (_, i) => ({
      id: `a-book-with-quite-a-long-title-${i}`,
      faceOut: true,
    }));
    const link = `https://a-rather-long-account-name.github.io/bookshelf/${toHash([many])}`;
    expect(link.length).toBeLessThan(2000);
  });

  it('hold codes and positions only', () => {
    expect(toHash(shelves)).toBe(`#shelf=1.${codeOf('a')}~${codeOf('b')}.${codeOf('c')}`);
  });

  it.each(['', '#', '#shelf=', '#shelf=2.abcd', '#shelf=1.', '#shelf=1.%%%', '#other=1.abcd'])(
    'refuse “%s”',
    (hash) => expect(fromHash(hash, ids)).toBeNull(),
  );
});

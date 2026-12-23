import { describe, expect, it } from 'vitest';
import generated from '../../data/generated/books.json';
import library from '../../data/library.json';
import { combine, idOf, parseGenerated, parseLibrary } from '../../src/domain/library';
import { codeOf } from '../../src/domain/shareLink';

describe('data/library.json', () => {
  const entries = parseLibrary(library);

  it('is valid, with a unique id and share code for every book', () => {
    const ids = entries.map(idOf);
    expect(new Set(ids).size).toBe(ids.length);
    expect(new Set(ids.map(codeOf)).size).toBe(ids.length);
  });

  it('can be combined with the generated file', () => {
    expect(combine(entries, parseGenerated(generated))).toHaveLength(entries.length);
  });
});

describe('parseLibrary', () => {
  const book = { title: 'Emma', author: 'Jane Austen' };

  it.each([
    [[book, { ...book, title: 'emma!' }], /“emma!”: is in the list twice/],
    [[{ ...book, rating: 6 }], /“Emma”: rating must be from 1 to 5/],
    [[{ title: 'Emma' }], /“Emma”: author/],
    [[book, { author: 'Nobody' }], /Book number 2: title/],
    [[{ ...book, raiting: 4 }], /“Emma”: .*raiting/],
    [[{ ...book, title: '???' }], /must contain a letter/],
    [{}, /must be a list/],
  ])('names the book and the problem (%#)', (json, message) => {
    expect(() => parseLibrary(json)).toThrow(message);
  });

  it('needs only a title and an author', () => {
    expect(parseLibrary([book])).toEqual([book]);
  });
});

describe('combine', () => {
  it('prefers what a person wrote and treats an empty comment as none', () => {
    const [book] = combine(
      [{ title: 'Emma', author: 'Jane Austen', blurb: 'Mine', comment: ' ', series: 'Set #2' }],
      [
        {
          id: 'emma',
          isbn: null,
          pages: 400,
          blurb: 'Fetched',
          blurbSource: 'apple',
          coverSource: null,
          coverSize: null,
          colours: null,
        },
      ],
    );
    expect(book).toMatchObject({ blurb: 'Mine', comment: null, pages: 400, seriesNumber: '2' });
  });
});

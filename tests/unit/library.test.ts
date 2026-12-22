import { describe, expect, it } from 'vitest';
import library from '../../data/library.json';

describe('data/library.json', () => {
  it('gives every book a title and an author', () => {
    for (const book of library) {
      expect(book.title.trim()).not.toBe('');
      expect(book.author.trim()).not.toBe('');
    }
  });

  it('has no duplicate books', () => {
    const keys = library.map((book) => `${book.title}|${book.author}`.toLowerCase());
    expect(new Set(keys).size).toBe(keys.length);
  });
});

import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { shapeOf } from '../../src/domain/bookShape';
import type { Book } from '../../src/domain/library';
import { ReadingView } from '../../src/features/reading/ReadingView';

const book: Book = {
  id: 'emma',
  title: 'Emma',
  author: 'Jane Austen',
  seriesNumber: null,
  rating: null,
  comment: null,
  blurb: 'A matchmaker is often wrong.',
  pages: 400,
  cover: null,
  colours: null,
};

const show = (shown: Book) =>
  render(
    <ReadingView
      book={shown}
      shape={shapeOf(shown)}
      from={new DOMRect()}
      faceOut={false}
      closing={false}
      onCloseRequest={vi.fn()}
      onClosed={vi.fn()}
    />,
  );

beforeAll(() => {
  // jsdom has no dialogs, animations or media queries.
  vi.stubGlobal('DOMRect', class {});
  vi.stubGlobal('matchMedia', () => ({ matches: true }));
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  Element.prototype.scrollTo = vi.fn();
});

afterEach(cleanup);

describe('ReadingView', () => {
  it('shows the rating and the note when there are any', () => {
    show({ ...book, rating: 4, comment: 'Read this in the bath.' });
    expect(screen.getByRole('img', { name: 'Rated 4 out of 5 by J' })).toBeTruthy();
    expect(screen.getByRole('complementary', { name: 'J’s note' }).textContent).toBe(
      'Read this in the bath.',
    );
  });

  it('leaves them out otherwise', () => {
    show(book);
    expect(screen.queryByRole('img')).toBeNull();
    expect(screen.queryByRole('complementary')).toBeNull();
    expect(screen.getByText('A matchmaker is often wrong.')).toBeTruthy();
  });
});

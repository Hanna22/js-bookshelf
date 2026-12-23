import { useDraggable } from '@dnd-kit/core';
import { memo, useRef, type CSSProperties } from 'react';
import type { BookShape } from '../../domain/bookShape';
import type { PlacedBook } from '../../domain/layout';
import type { Book } from '../../domain/library';
import { Cover } from '../book/Cover';
import { Spine } from '../book/Spine';
import styles from './ShelfBook.module.css';
import { useSlide } from './useSlide';

export type Emphasis = 'none' | 'found' | 'dimmed';

interface Props {
  book: Book;
  shape: BookShape;
  placed: PlacedBook;
  /** Where the plank is, in shelf units from the top of the bookcase. */
  floor: number;
  unit: number;
  emphasis: Emphasis;
  arranging: boolean;
  held: boolean;
  away: boolean;
}

export const ShelfBook = memo(function ShelfBook(props: Props) {
  const { book, shape, placed, floor, unit, emphasis, arranging, held, away } = props;
  const place = useRef<HTMLLIElement>(null);
  const { setNodeRef, listeners, isDragging } = useDraggable({ id: book.id, disabled: !arranging });
  const x = placed.x * unit;
  const y = (floor - shape.height) * unit;
  useSlide(place, book.id, x, y);

  return (
    <li
      ref={place}
      className={styles.place}
      style={
        {
          '--width': placed.width,
          '--height': shape.height,
          '--lean': `${placed.lean}deg`,
          transform: `translate(${x}px, ${y}px)`,
        } as CSSProperties
      }
    >
      <button
        ref={setNodeRef}
        type="button"
        className={styles.book}
        data-book={book.id}
        data-face-out={placed.faceOut || undefined}
        data-emphasis={emphasis}
        data-arranging={arranging || undefined}
        data-held={held || undefined}
        data-away={isDragging || away || undefined}
        aria-label={`${book.title} by ${book.author}`}
        aria-describedby={arranging ? 'arranging-help' : undefined}
        {...(arranging ? listeners : {})}
      >
        {placed.faceOut ? (
          <Cover book={book} shape={shape} />
        ) : (
          <Spine shape={shape} mark={book.seriesNumber} />
        )}
      </button>
    </li>
  );
});

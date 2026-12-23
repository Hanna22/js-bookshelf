import {
  useMemo,
  useState,
  type CSSProperties,
  type KeyboardEventHandler,
  type MouseEvent,
} from 'react';
import type { Arrangement } from '../../domain/arrangement';
import { PLANK_STEP, OPENING_HEIGHT, type Layout } from '../../domain/layout';
import { booksById, shapes } from '../../library';
import { ShelfObject } from '../room/ShelfObject';
import styles from './Bookcase.module.css';
import { ShelfBook, type Emphasis } from './ShelfBook';
import { PositionsContext } from './useSlide';

interface Props {
  /** Decides the reading order. Stays the same while a book is on the move. */
  arrangement: Arrangement;
  layout: Layout;
  unit: number;
  found: ReadonlySet<string> | null;
  arranging: boolean;
  heldId: string | null;
  awayId: string | null;
  evening: boolean;
  onLampClick: () => void;
  onBookClick: (id: string, button: HTMLElement) => void;
  onKeyDown?: KeyboardEventHandler;
}

const floorOf = (plank: number) => plank * PLANK_STEP + OPENING_HEIGHT;

function emphasisOf(id: string, found: ReadonlySet<string> | null): Emphasis {
  if (!found) return 'none';
  return found.has(id) ? 'found' : 'dimmed';
}

export function Bookcase(props: Props) {
  const { arrangement, layout, unit, found, arranging, heldId, awayId, evening } = props;
  const [positions] = useState(() => new Map<string, { x: number; y: number }>());
  const placedById = useMemo(
    () => new Map(layout.books.map((placed) => [placed.id, placed])),
    [layout],
  );

  const handleClick = (event: MouseEvent<HTMLElement>) => {
    const button = (event.target as Element).closest<HTMLElement>('[data-book]');
    if (button?.dataset.book) props.onBookClick(button.dataset.book, button);
  };

  return (
    <PositionsContext value={positions}>
      <div
        className={styles.shelves}
        style={{ '--u': `${unit}px`, '--planks': layout.planks.length } as CSSProperties}
        onClick={handleClick}
        onKeyDown={props.onKeyDown}
      >
        {layout.planks.map((shelf, plank) => (
          <div key={plank} className={styles.opening} data-shelf={shelf}>
            <div className={styles.plank} />
          </div>
        ))}
        {layout.props.map((prop) => (
          <ShelfObject
            key={prop.name}
            name={prop.name}
            x={prop.x}
            floor={floorOf(prop.plank)}
            evening={evening}
            onLampClick={props.onLampClick}
          />
        ))}
        {arrangement.map((shelf, index) => (
          <ul key={index} aria-label={`Shelf ${index + 1}`}>
            {shelf.map(({ id }) => {
              const book = booksById.get(id);
              const shape = shapes.get(id);
              const placed = placedById.get(id);
              if (!book || !shape || !placed) return null;
              return (
                <ShelfBook
                  key={id}
                  book={book}
                  shape={shape}
                  placed={placed}
                  floor={floorOf(placed.plank)}
                  unit={unit}
                  emphasis={emphasisOf(id, found)}
                  arranging={arranging}
                  held={heldId === id}
                  away={awayId === id}
                />
              );
            })}
          </ul>
        ))}
      </div>
    </PositionsContext>
  );
}

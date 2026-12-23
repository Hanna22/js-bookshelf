import {
  DndContext,
  DragOverlay,
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type DndContextProps,
} from '@dnd-kit/core';
import type { CSSProperties, ReactNode } from 'react';
import { booksById, shapes } from '../../library';
import { prefersReducedMotion } from '../../reducedMotion';
import { Cover } from '../book/Cover';
import { Spine } from '../book/Spine';
import styles from './Dragging.module.css';

interface Props {
  handlers: Pick<DndContextProps, 'onDragStart' | 'onDragMove' | 'onDragEnd' | 'onDragCancel'>;
  /** The book in the hand, or null. */
  held: { id: string; faceOut: boolean } | null;
  unit: number;
  children: ReactNode;
}

const quiet = () => undefined;

/** The shelf announces moves itself, in words that fit a bookcase. */
const accessibility = {
  announcements: { onDragStart: quiet, onDragOver: quiet, onDragEnd: quiet, onDragCancel: quiet },
};

const SETTLE = { duration: 240, easing: 'cubic-bezier(0.22, 0.9, 0.3, 1)' };

function HeldBook({ id, faceOut, unit }: { id: string; faceOut: boolean; unit: number }) {
  const book = booksById.get(id);
  const shape = shapes.get(id);
  if (!book || !shape) return null;
  return (
    <div className={styles.held} style={{ '--u': `${unit}px` } as CSSProperties}>
      {faceOut ? (
        <Cover book={book} shape={shape} eager />
      ) : (
        <Spine shape={shape} mark={book.seriesNumber} />
      )}
    </div>
  );
}

export function Dragging({ handlers, held, unit, children }: Props) {
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 5 } }),
    // A short hold, so that a swipe still scrolls the page.
    useSensor(TouchSensor, { activationConstraint: { delay: 180, tolerance: 8 } }),
  );
  return (
    <DndContext sensors={sensors} accessibility={accessibility} {...handlers}>
      {children}
      <DragOverlay dropAnimation={prefersReducedMotion() ? null : SETTLE}>
        {held && <HeldBook {...held} unit={unit} />}
      </DragOverlay>
    </DndContext>
  );
}

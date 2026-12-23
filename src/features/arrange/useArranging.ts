import type { DragMoveEvent, DragStartEvent } from '@dnd-kit/core';
import {
  useCallback,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type RefObject,
} from 'react';
import {
  findPlace,
  moveBook,
  removeBook,
  sameArrangement,
  turnBook,
  type Arrangement,
  type Place,
} from '../../domain/arrangement';
import { PLANK_STEP, placeAt, type Layout } from '../../domain/layout';
import { booksById } from '../../library';

interface Move {
  id: string;
  by: 'pointer' | 'keyboard';
  preview: Arrangement;
}

interface Options {
  arrangement: Arrangement;
  layOut: (arrangement: Arrangement) => Layout | null;
  unit: number;
  inside: RefObject<HTMLElement | null>;
  onChange: (arrangement: Arrangement) => void;
}

const titleOf = (id: string) => booksById.get(id)?.title ?? 'The book';

function describePlace(arrangement: Arrangement, id: string): string {
  const place = findPlace(arrangement, id);
  if (!place) return '';
  const count = arrangement[place.shelf]?.length ?? 0;
  return `shelf ${place.shelf + 1}, position ${place.index + 1} of ${count}`;
}

/** One step along the books. At the end of a shelf it goes on to the next one. */
function stepSideways(arrangement: Arrangement, id: string, step: 1 | -1): Place | null {
  const place = findPlace(arrangement, id);
  if (!place) return null;
  const last = (arrangement[place.shelf]?.length ?? 1) - 1;
  const index = place.index + step;
  if (index >= 0 && index <= last) return { shelf: place.shelf, index };
  const shelf = place.shelf + step;
  const neighbour = arrangement[shelf];
  if (!neighbour) return null;
  return { shelf, index: step === 1 ? 0 : neighbour.length };
}

/** Moving books by mouse, touch or keyboard. Nothing is kept until the book is put down. */
export function useArranging({ arrangement, layOut, unit, inside, onChange }: Options) {
  const [move, setMove] = useState<Move | null>(null);
  const [message, setMessage] = useState('');
  const pointer = useRef({ x: 0, y: 0 });
  const refocus = useRef<string | null>(null);
  const shown = move?.preview ?? arrangement;

  const movingId = move?.id ?? null;
  const layoutOfOthers = useMemo(
    () => (movingId ? layOut(removeBook(arrangement, movingId)) : null),
    [arrangement, layOut, movingId],
  );

  useLayoutEffect(() => {
    if (move?.by !== 'pointer') return;
    const follow = (event: MouseEvent | TouchEvent) => {
      const point = 'touches' in event ? event.touches[0] : event;
      if (point) pointer.current = { x: point.clientX, y: point.clientY };
    };
    window.addEventListener('mousemove', follow, { capture: true });
    window.addEventListener('touchmove', follow, { capture: true });
    return () => {
      window.removeEventListener('mousemove', follow, { capture: true });
      window.removeEventListener('touchmove', follow, { capture: true });
    };
  }, [move?.by]);

  // Putting a book down can give it a new element, which has to take over the focus.
  useLayoutEffect(() => {
    if (!refocus.current) return;
    document.querySelector<HTMLElement>(`[data-book="${refocus.current}"]`)?.focus();
    refocus.current = null;
  }, [arrangement]);

  const place = (to: Place | null) => {
    if (!move || !to) return;
    const preview = moveBook(arrangement, move.id, to);
    if (sameArrangement(preview, move.preview)) return;
    setMove({ ...move, preview });
    if (move.by === 'keyboard') setMessage(describePlace(preview, move.id));
  };

  const putDown = () => {
    if (!move) return;
    if (move.by === 'keyboard') refocus.current = move.id;
    setMessage(`${titleOf(move.id)} put down on ${describePlace(move.preview, move.id)}.`);
    if (!sameArrangement(move.preview, arrangement)) onChange(move.preview);
    setMove(null);
  };

  const cancel = useCallback(() => {
    setMove(null);
    setMessage('The book is back where it was.');
  }, []);

  const onDragStart = ({ active, activatorEvent }: DragStartEvent) => {
    const point =
      'touches' in activatorEvent
        ? (activatorEvent as TouchEvent).touches[0]
        : (activatorEvent as MouseEvent);
    if (point) pointer.current = { x: point.clientX, y: point.clientY };
    const id = String(active.id);
    setMove({ id, by: 'pointer', preview: arrangement });
    setMessage(`${titleOf(id)} picked up.`);
  };

  const onDragMove = ({ active }: DragMoveEvent) => {
    const origin = inside.current?.getBoundingClientRect();
    if (!origin || !layoutOfOthers || move?.id !== active.id) return;
    const x = (pointer.current.x - origin.left) / unit;
    const y = (pointer.current.y - origin.top) / unit;
    place(placeAt(layoutOfOthers, Math.floor(y / PLANK_STEP), x));
  };

  const stepVertically = (id: string, step: 1 | -1): Place | null => {
    const placed = layOut(shown)?.books.find((book) => book.id === id);
    const plank = placed ? placed.plank + step : -1;
    if (!placed || !layoutOfOthers || plank < 0) return null;
    return placeAt(layoutOfOthers, plank, placed.x + placed.width / 2);
  };

  const turn = (id: string) => {
    const turned = turnBook(arrangement, id);
    const book = turned.flat().find((item) => item.id === id);
    onChange(turned);
    setMessage(`${titleOf(id)} now stands ${book?.faceOut ? 'face-out' : 'spine-out'}.`);
  };

  const onKeyDown = (event: KeyboardEvent) => {
    const id = (event.target as Element).closest<HTMLElement>('[data-book]')?.dataset.book;
    if (!id) return;
    const holds = move?.by === 'keyboard' && move.id === id;
    if (event.key === ' ') {
      event.preventDefault();
      if (holds) return putDown();
      setMove({ id, by: 'keyboard', preview: arrangement });
      setMessage(`${titleOf(id)} picked up from ${describePlace(arrangement, id)}.`);
      return;
    }
    if (!holds) return;
    const steps: Record<string, () => void> = {
      ArrowLeft: () => place(stepSideways(shown, id, -1)),
      ArrowRight: () => place(stepSideways(shown, id, 1)),
      ArrowUp: () => place(stepVertically(id, -1)),
      ArrowDown: () => place(stepVertically(id, 1)),
      Escape: cancel,
      Enter: putDown,
      Tab: putDown,
    };
    const step = steps[event.key];
    if (!step) return;
    if (event.key !== 'Tab') event.preventDefault();
    step();
  };

  return {
    shown,
    move,
    message,
    turn,
    putDown,
    onKeyDown,
    dragHandlers: { onDragStart, onDragMove, onDragEnd: putDown, onDragCancel: cancel },
  };
}

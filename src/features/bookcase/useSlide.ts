import { useContext, createContext, useLayoutEffect, type RefObject } from 'react';
import { prefersReducedMotion } from '../../reducedMotion';

interface Point {
  x: number;
  y: number;
}

/** Remembers where each book stood, even when its element is replaced by a new one. */
export const PositionsContext = createContext(new Map<string, Point>());

const ANIMATION = 'slide';

const at = ({ x, y }: Point) => `translate(${x}px, ${y}px)`;

function visiblePosition(element: HTMLElement): Point | null {
  const running = element.getAnimations().find(({ id }) => id === ANIMATION);
  if (!running) return null;
  const { m41: x, m42: y } = new DOMMatrixReadOnly(getComputedStyle(element).transform);
  running.cancel();
  return { x, y };
}

/** Slides a book from its previous place to the new one. */
export function useSlide(ref: RefObject<HTMLElement | null>, id: string, x: number, y: number) {
  const positions = useContext(PositionsContext);
  useLayoutEffect(() => {
    const element = ref.current;
    const previous = positions.get(id);
    positions.set(id, { x, y });
    if (!element || !previous || (previous.x === x && previous.y === y)) return;
    if (prefersReducedMotion()) return;
    const from = visiblePosition(element) ?? previous;
    element.animate([{ transform: at(from) }, { transform: at({ x, y }) }], {
      id: ANIMATION,
      duration: 280,
      easing: 'cubic-bezier(0.22, 0.9, 0.3, 1)',
    });
  }, [positions, ref, id, x, y]);
}

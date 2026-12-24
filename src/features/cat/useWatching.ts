import { useEffect, type RefObject } from 'react';
import { prefersReducedMotion } from '../../reducedMotion';

/** Where the eyes are, as a part of the height of the cat. */
const EYE_LEVEL = 0.44;
/** From this many pixels away the eyes look as far to the side as they can. */
const FAR = 260;

const limited = (distance: number) => Math.max(-1, Math.min(1, distance / FAR)).toFixed(2);

/** The eyes follow the mouse or the last touch. */
export function useWatching(cat: RefObject<HTMLElement | null>) {
  useEffect(() => {
    let frame = 0;
    const look = ({ clientX, clientY }: PointerEvent) => {
      if (prefersReducedMotion()) return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const element = cat.current;
        if (!element) return;
        const { left, top, width, height } = element.getBoundingClientRect();
        element.style.setProperty('--look-x', limited(clientX - left - width * 0.45));
        element.style.setProperty('--look-y', limited(clientY - top - height * EYE_LEVEL));
      });
    };
    window.addEventListener('pointermove', look, { passive: true });
    window.addEventListener('pointerdown', look, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', look);
      window.removeEventListener('pointerdown', look);
    };
  }, [cat]);
}

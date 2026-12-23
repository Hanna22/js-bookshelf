import { useLayoutEffect, useState, type RefObject } from 'react';
import { SHELF_WIDTH } from '../../domain/layout';

const SMALLEST_UNIT = 0.94;
const LARGEST_UNIT = 1.3;

interface CaseSize {
  /** Pixels per shelf unit. */
  unit: number;
  /** Plank length in shelf units. */
  plankWidth: number;
}

function sizeFor(width: number): CaseSize {
  const unit = Math.min(LARGEST_UNIT, Math.max(SMALLEST_UNIT, width / SHELF_WIDTH));
  return { unit, plankWidth: width / unit };
}

/** Measures the inside of the bookcase before the first paint, and again when it changes. */
export function useCaseSize(inside: RefObject<HTMLElement | null>): CaseSize | null {
  const [size, setSize] = useState<CaseSize | null>(null);
  useLayoutEffect(() => {
    const element = inside.current;
    if (!element) return;
    const measure = () => setSize(sizeFor(element.clientWidth));
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [inside]);
  return size;
}

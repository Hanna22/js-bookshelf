import { useEffect } from 'react';
import { prefersReducedMotion } from '../../reducedMotion';

/** On a phone the first match can be far below the search field. */
export function useScrollToFound(found: ReadonlySet<string> | null) {
  useEffect(() => {
    if (!found || found.size === 0) return;
    const matches = [...document.querySelectorAll('[data-emphasis="found"]')];
    const isVisible = (element: Element) => {
      const { top, bottom } = element.getBoundingClientRect();
      return top > 60 && bottom < innerHeight;
    };
    if (matches.some(isVisible)) return;
    const behavior = prefersReducedMotion() ? 'auto' : 'smooth';
    matches[0]?.scrollIntoView({ block: 'center', behavior });
  }, [found]);
}

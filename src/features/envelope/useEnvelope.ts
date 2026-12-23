import { useCallback, useEffect, useState, type RefObject } from 'react';

const isEnvelope = (state: unknown) =>
  typeof state === 'object' && state !== null && 'envelope' in state;

/** Opening the envelope adds a step to the browser history, so that the back button closes it. */
export function useEnvelope(button: RefObject<HTMLElement | null>) {
  /** Where the envelope stood when it was picked up, or null while it is on the shelf. */
  const [from, setFrom] = useState<DOMRect | null>(null);
  const [closing, setClosing] = useState(false);

  const pickUp = useCallback(() => {
    setClosing(false);
    setFrom(button.current?.getBoundingClientRect() ?? null);
  }, [button]);

  useEffect(() => {
    if (isEnvelope(history.state)) history.replaceState(null, '');
    const follow = (event: PopStateEvent) => {
      if (isEnvelope(event.state)) pickUp();
      else setClosing(true);
    };
    window.addEventListener('popstate', follow);
    return () => window.removeEventListener('popstate', follow);
  }, [pickUp]);

  const open = useCallback(() => {
    history.pushState({ envelope: true }, '');
    pickUp();
  }, [pickUp]);

  const requestClose = useCallback(() => {
    if (isEnvelope(history.state)) history.back();
  }, []);

  const finishClosing = useCallback(() => {
    setFrom(null);
    setClosing(false);
  }, []);

  return { from, closing, open, requestClose, finishClosing };
}

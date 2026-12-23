import { useCallback, useEffect, useState } from 'react';

interface OpenBook {
  id: string;
  /** Where the book stood when it was taken from the shelf. */
  from: DOMRect;
}

const bookIn = (state: unknown) =>
  typeof state === 'object' && state !== null && 'book' in state ? String(state.book) : null;

/** Opening a book adds a step to the browser history, so that the back button closes it. */
export function useReading() {
  const [open, setOpen] = useState<OpenBook | null>(null);
  const [closing, setClosing] = useState(false);

  useEffect(() => {
    if (bookIn(history.state)) history.replaceState(null, '');
    const follow = (event: PopStateEvent) => {
      const id = bookIn(event.state);
      const button = id && document.querySelector(`[data-book="${CSS.escape(id)}"]`);
      if (button) {
        setClosing(false);
        setOpen({ id, from: button.getBoundingClientRect() });
      } else {
        setClosing(true);
      }
    };
    window.addEventListener('popstate', follow);
    return () => window.removeEventListener('popstate', follow);
  }, []);

  const openBook = useCallback((id: string, button: HTMLElement) => {
    history.pushState({ book: id }, '');
    setClosing(false);
    setOpen({ id, from: button.getBoundingClientRect() });
  }, []);

  const requestClose = useCallback(() => {
    if (bookIn(history.state)) history.back();
  }, []);

  const finishClosing = useCallback(() => {
    setOpen(null);
    setClosing(false);
  }, []);

  return { open, closing, openBook, requestClose, finishClosing };
}

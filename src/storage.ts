const PREFIX = 'bookshelf:';

/** Browser storage can be full, switched off or blocked. The shelf then works without it. */
export function readSaved(key: string): string | null {
  try {
    return localStorage.getItem(PREFIX + key);
  } catch {
    return null;
  }
}

export function save(key: string, value: string): void {
  try {
    localStorage.setItem(PREFIX + key, value);
  } catch {
    // Nothing is lost on this page. It is only not there on the next visit.
  }
}

export function forget(key: string): void {
  try {
    localStorage.removeItem(PREFIX + key);
  } catch {
    // Blocked storage has nothing to forget.
  }
}

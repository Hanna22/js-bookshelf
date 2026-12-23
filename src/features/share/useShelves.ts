import { useCallback, useEffect, useState } from 'react';
import { parseArrangement, sameArrangement, type Arrangement } from '../../domain/arrangement';
import { fromHash, toHash } from '../../domain/shareLink';
import { booksById, fitToShelves, publishedArrangement } from '../../library';
import { forget, readSaved, save } from '../../storage';

const KEY = 'arrangement';

interface Shelves {
  arrangement: Arrangement;
  /** True while showing the arrangement of a link, which is never saved over the visitor's own. */
  shared: boolean;
}

function readOwn(): Arrangement {
  try {
    const saved = readSaved(KEY);
    return saved ? fitToShelves(parseArrangement(JSON.parse(saved))) : publishedArrangement;
  } catch {
    return publishedArrangement;
  }
}

function read(): Shelves {
  const linked = fromHash(location.hash, booksById.keys());
  return linked
    ? { arrangement: fitToShelves(linked), shared: true }
    : { arrangement: readOwn(), shared: false };
}

const setHash = (hash: string) =>
  history.replaceState(history.state, '', location.pathname + location.search + hash);

export const linkTo = (arrangement: Arrangement) =>
  location.origin + location.pathname + toHash(arrangement);

export function useShelves() {
  const [shelves, setShelves] = useState(read);
  const { shared } = shelves;

  useEffect(() => {
    const follow = () => setShelves(read());
    window.addEventListener('hashchange', follow);
    return () => window.removeEventListener('hashchange', follow);
  }, []);

  /** Keeps a change: in the browser, or in the address while looking at somebody's link. */
  const change = useCallback(
    (arrangement: Arrangement) => {
      if (shared) setHash(toHash(arrangement));
      else if (sameArrangement(arrangement, publishedArrangement)) forget(KEY);
      else save(KEY, JSON.stringify(arrangement));
      setShelves({ arrangement, shared });
    },
    [shared],
  );

  const restorePublished = useCallback(() => change(publishedArrangement), [change]);

  const leaveShared = useCallback(() => {
    setHash('');
    setShelves({ arrangement: readOwn(), shared: false });
  }, []);

  return { ...shelves, change, restorePublished, leaveShared };
}

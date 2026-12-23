import { useState } from 'react';
import { readSaved, save } from '../../storage';

const KEY = 'light';

/** The lamp is remembered. A first visit follows the light or dark setting of the device. */
export function useEvening(): [boolean, () => void] {
  const [evening, setEvening] = useState(() => {
    const saved = readSaved(KEY);
    return saved ? saved === 'evening' : matchMedia('(prefers-color-scheme: dark)').matches;
  });
  const toggle = () => {
    save(KEY, evening ? 'day' : 'evening');
    setEvening(!evening);
  };
  return [evening, toggle];
}

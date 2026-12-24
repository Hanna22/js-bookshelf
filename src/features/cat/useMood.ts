import { useCallback, useEffect, useState } from 'react';

type Mood = 'grumpy' | 'glaring' | 'hissing' | 'swatting' | 'purring';

/** How the cat answers one stroke after another, before it starts again. */
const ANSWERS: { mood: Mood; says: string; lasts: number }[] = [
  { mood: 'glaring', says: 'The cat glares at you.', lasts: 1800 },
  { mood: 'hissing', says: 'The cat hisses.', lasts: 1500 },
  { mood: 'swatting', says: 'The cat swats at you.', lasts: 1300 },
  { mood: 'purring', says: 'The cat purrs, and would rather you told nobody.', lasts: 3600 },
];

export function useMood() {
  const [strokes, setStrokes] = useState(0);
  const [calm, setCalm] = useState(true);
  const answer = strokes > 0 && !calm ? ANSWERS[(strokes - 1) % ANSWERS.length] : undefined;

  useEffect(() => {
    if (!answer) return;
    const timer = setTimeout(() => setCalm(true), answer.lasts);
    return () => clearTimeout(timer);
  }, [answer]);

  const stroke = useCallback(() => {
    setStrokes((count) => count + 1);
    setCalm(false);
  }, []);

  return { mood: answer?.mood ?? 'grumpy', says: answer?.says ?? '', stroke };
}

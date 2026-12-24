import { useRef, type CSSProperties } from 'react';
import styles from './Cat.module.css';
import { CatDrawing } from './drawing';
import { useMood } from './useMood';
import { useWatching } from './useWatching';

const width = { '--w': 170 } as CSSProperties;

/** Does not want to be stroked. */
export function Cat({ evening }: { evening: boolean }) {
  const button = useRef<HTMLButtonElement>(null);
  const { mood, says, stroke } = useMood();
  useWatching(button);

  return (
    <>
      <button
        ref={button}
        type="button"
        className={styles.cat}
        style={width}
        data-mood={mood}
        data-evening={evening || undefined}
        aria-label="Cat"
        onClick={stroke}
      >
        <CatDrawing />
      </button>
      <span className="visually-hidden" aria-live="polite">
        {says}
      </span>
    </>
  );
}

import type { CSSProperties } from 'react';
import type { PropName } from '../../domain/layout';
import { Lamp } from './Lamp';
import { Mug } from './Mug';
import { Plant } from './Plant';
import styles from './ShelfObject.module.css';

interface Props {
  name: PropName;
  x: number;
  floor: number;
  evening: boolean;
  onLampClick: () => void;
}

/** Something that stands on a shelf between the books. Only the lamp does anything. */
export function ShelfObject({ name, x, floor, evening, onLampClick }: Props) {
  const place = { '--x': x, '--floor': floor } as CSSProperties;
  if (name === 'lamp') {
    return (
      <button
        type="button"
        className={styles.object}
        style={place}
        data-lamp
        aria-label="Lamp"
        aria-pressed={evening}
        onClick={onLampClick}
      >
        <Lamp lit={evening} />
      </button>
    );
  }
  return (
    <div className={styles.object} style={place} aria-hidden>
      {name === 'plant' ? <Plant /> : <Mug />}
    </div>
  );
}

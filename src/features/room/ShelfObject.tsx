import type { CSSProperties } from 'react';
import type { PropName } from '../../domain/layout';
import { Envelope } from '../envelope/Envelope';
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

/** Something that stands on a shelf between the books. The lamp is a switch, and an envelope stands behind the mug. */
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
    <div className={styles.object} style={place}>
      {name === 'plant' ? (
        <Plant />
      ) : (
        <>
          <Envelope />
          <Mug />
        </>
      )}
    </div>
  );
}

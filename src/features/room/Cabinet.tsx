import type { ReactNode, RefObject } from 'react';
import styles from './Cabinet.module.css';

interface Props {
  insideRef: RefObject<HTMLDivElement | null>;
  controls: ReactNode;
  children: ReactNode;
}

/** The wooden frame: a cornice with the name plate and the controls, two sides and a plinth. */
export function Cabinet({ insideRef, controls, children }: Props) {
  return (
    <div className={styles.cabinet}>
      <header className={styles.cornice}>
        <h1 className={styles.plate}>J’s Bookshelf</h1>
        {controls}
      </header>
      <div className={styles.frame}>
        <div ref={insideRef}>{children}</div>
      </div>
      <div className={styles.plinth} aria-hidden />
    </div>
  );
}

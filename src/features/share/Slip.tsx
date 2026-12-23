import type { ReactNode } from 'react';
import styles from './Slip.module.css';

/** A slip of paper that sticks out below, for the few things the shelf has to say. */
export function Slip({ children }: { children: ReactNode }) {
  return (
    <div className={styles.place} role="status">
      {children && <div className={styles.slip}>{children}</div>}
    </div>
  );
}

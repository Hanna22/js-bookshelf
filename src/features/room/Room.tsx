import type { ReactNode } from 'react';
import type { Layout } from '../../domain/layout';
import { LampLight } from './LampLight';
import styles from './Room.module.css';

interface Props {
  evening: boolean;
  layout: Layout | null;
  children: ReactNode;
}

export function Room({ evening, layout, children }: Props) {
  return (
    <div className={styles.room} data-evening={evening || undefined}>
      <div className={styles.window} aria-hidden />
      <div className={styles.floor} aria-hidden />
      <main className={styles.furniture}>{children}</main>
      <footer className={styles.credits}>
        Covers and descriptions: <a href="https://openlibrary.org">Open Library</a> and Apple Books
      </footer>
      <LampLight evening={evening} layout={layout} />
    </div>
  );
}

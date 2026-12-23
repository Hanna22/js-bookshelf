import type { CSSProperties } from 'react';
import type { BookShape } from '../../domain/bookShape';
import type { Book } from '../../domain/library';
import styles from './Cover.module.css';

interface Props {
  book: Book;
  shape: BookShape;
  eager?: boolean;
}

/** The real cover, or a plain cloth binding while none has been found. */
export function Cover({ book, shape, eager = false }: Props) {
  const colours = { '--background': shape.background, '--text': shape.text } as CSSProperties;
  if (!book.cover) {
    return (
      <span aria-hidden className={`${styles.cover} ${styles.cloth}`} style={colours}>
        <span className={styles.title} data-text={book.title} />
        <span className={styles.author} data-text={book.author} />
      </span>
    );
  }
  return (
    <span className={styles.cover} style={colours}>
      <img
        src={`./covers/${book.id}.webp`}
        width={book.cover.width}
        height={book.cover.height}
        alt=""
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        draggable={false}
      />
    </span>
  );
}

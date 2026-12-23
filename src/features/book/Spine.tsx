import type { CSSProperties } from 'react';
import type { BookShape, SpineText } from '../../domain/bookShape';
import styles from './Spine.module.css';

const sizeOf = ({ size }: SpineText) => ({ '--size': size }) as CSSProperties;

function Lettering({ text, className }: { text: SpineText; className?: string }) {
  return (
    <span className={className} style={sizeOf(text)}>
      {text.lines.map((line) => (
        <span key={line} className={styles.line} data-text={line} />
      ))}
    </span>
  );
}

/**
 * A drawn spine. Its lettering is painted on by the styles, as part of the picture: the button
 * around it carries the full title and author.
 */
export function Spine({ shape, mark }: { shape: BookShape; mark: string | null }) {
  const title = <Lettering key="title" text={shape.title} className={styles.title} />;
  const author = <Lettering key="author" text={shape.author} className={styles.author} />;
  return (
    <span
      aria-hidden
      className={styles.spine}
      data-design={shape.design}
      data-material={shape.material}
      data-typeface={shape.typeface}
      data-uppercase={shape.uppercase || undefined}
      data-author-first={shape.authorFirst || undefined}
      style={
        {
          '--background': shape.background,
          '--text': shape.text,
          '--accent': shape.accent,
          '--on-accent': shape.onAccent,
        } as CSSProperties
      }
    >
      {shape.authorFirst ? [author, title] : [title, author]}
      {mark ? (
        <span className={styles.mark} data-text={mark} />
      ) : (
        <span className={styles.colophon} />
      )}
    </span>
  );
}

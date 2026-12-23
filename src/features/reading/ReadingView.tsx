import { useEffect, useLayoutEffect, useRef, type CSSProperties, type MouseEvent } from 'react';
import type { BookShape } from '../../domain/bookShape';
import type { Book } from '../../domain/library';
import { prefersReducedMotion } from '../../reducedMotion';
import { Cover } from '../book/Cover';
import { Spine } from '../book/Spine';
import styles from './ReadingView.module.css';
import { Stars } from './Stars';

interface Props {
  book: Book;
  shape: BookShape;
  from: DOMRect;
  faceOut: boolean;
  closing: boolean;
  onCloseRequest: () => void;
  onClosed: () => void;
}

const TURN = { duration: 720, easing: 'cubic-bezier(0.3, 0.75, 0.25, 1)' };

/** Steps from the book's place on the shelf, spine forward, to the reader's hand, cover forward. */
function turningSteps(from: DOMRect, to: DOMRect, faceOut: boolean): Keyframe[] {
  const scale = from.height / to.height;
  const x = (faceOut ? from.left : from.right) - to.left;
  const y = from.top + from.height / 2 - (to.top + to.height / 2);
  const step = (dx: number, dy: number, size: number, turn: number) =>
    `translate(${dx}px, ${dy}px) perspective(1500px) scale(${size}) rotateY(${turn}deg)`;
  const turn = faceOut ? 0 : 90;
  return [
    { transform: step(x, y, scale, turn) },
    { transform: step(x, y - 26, scale * 1.12, turn), offset: 0.24, easing: 'ease-in-out' },
    { transform: step(0, 0, 1, 0) },
  ];
}

export function ReadingView(props: Props) {
  const { book, shape, from, faceOut, closing, onCloseRequest, onClosed } = props;
  const dialog = useRef<HTMLDialogElement>(null);
  const volume = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const turning = useRef<Animation | null>(null);

  useLayoutEffect(() => {
    const element = dialog.current;
    if (!element || element.open) return;
    element.showModal();
    heading.current?.focus({ preventScroll: true });
    element.scrollTo(0, 0);
    if (!volume.current || prefersReducedMotion()) return;
    const steps = turningSteps(from, volume.current.getBoundingClientRect(), faceOut);
    turning.current = volume.current.animate(steps, { ...TURN, fill: 'backwards' });
  }, [from, faceOut]);

  useEffect(() => {
    if (!closing) return;
    // Closing the dialog also gives the focus back to the book on the shelf.
    const finish = () => {
      dialog.current?.close();
      onClosed();
    };
    const animation = turning.current;
    if (!animation) {
      finish();
      return;
    }
    dialog.current?.scrollTo(0, 0);
    animation.onfinish = finish;
    animation.updatePlaybackRate(-1.35);
    animation.play();
  }, [closing, onClosed]);

  const closeWhenOutside = (event: MouseEvent) => {
    if (!(event.target as Element).closest('[data-inside]')) onCloseRequest();
  };

  return (
    <dialog
      ref={dialog}
      className={styles.reading}
      data-closing={closing || undefined}
      aria-labelledby="reading-title"
      style={{ '--book-height': shape.height, '--book-width': shape.coverWidth } as CSSProperties}
      onClick={closeWhenOutside}
      onCancel={(event) => {
        event.preventDefault();
        onCloseRequest();
      }}
    >
      <div className={styles.spread}>
        <div className={styles.coverSide}>
          <div ref={volume} className={styles.volume} data-inside>
            <div className={styles.front}>
              <Cover book={book} shape={shape} eager />
            </div>
            <div
              className={styles.back}
              style={{ '--thickness': shape.thickness } as CSSProperties}
              aria-hidden
            >
              <Spine shape={shape} mark={book.seriesNumber} />
            </div>
          </div>
        </div>
        <article className={styles.page} data-inside>
          <h2 ref={heading} id="reading-title" className={styles.title} tabIndex={-1}>
            {book.title}
          </h2>
          <p className={styles.author}>{book.author}</p>
          {book.rating && <Stars rating={book.rating} />}
          {book.blurb && <p className={styles.blurb}>{book.blurb}</p>}
          {book.comment && (
            <aside className={styles.note} aria-label="J’s note">
              {book.comment}
            </aside>
          )}
          <button type="button" className={styles.close} onClick={onCloseRequest}>
            Put it back
          </button>
        </article>
      </div>
    </dialog>
  );
}

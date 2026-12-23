import { useEffect, useLayoutEffect, useRef, useState, type MouseEvent } from 'react';
import { prefersReducedMotion } from '../../reducedMotion';
import { Back, ClosedFlap, OpenFlap, Pocket, VIEW_BOX } from './drawing';
import styles from './OpenEnvelope.module.css';

interface Props {
  from: DOMRect;
  closing: boolean;
  onCloseRequest: () => void;
  onClosed: () => void;
}

const DURATION = 1900;
const FADE = 350;

/** The parts share one timeline, so that closing can play all of it backwards. */
function steps(from: DOMRect, to: DOMRect): Record<string, Keyframe[]> {
  const x = from.left + from.width / 2 - (to.left + to.width / 2);
  const y = from.top + from.height / 2 - (to.top + to.height / 2);
  const flap = (before: number, after: number, start: number, end: number) => [
    { transform: `scaleY(${before})` },
    { transform: `scaleY(${before})`, offset: start, easing: 'ease-in-out' },
    { transform: `scaleY(${after})`, offset: end },
    { transform: `scaleY(${after})` },
  ];
  return {
    envelope: [
      {
        transform: `translate(${x}px, ${y}px) scale(${from.width / to.width}) rotate(6deg)`,
        easing: 'cubic-bezier(0.3, 0.75, 0.25, 1)',
      },
      { transform: 'none', offset: 0.4 },
      { transform: 'none' },
    ],
    closedFlap: flap(1, 0, 0.4, 0.52),
    openFlap: flap(0, -1, 0.52, 0.64),
    card: [
      { transform: 'translateY(var(--tucked))' },
      {
        transform: 'translateY(var(--tucked))',
        offset: 0.62,
        easing: 'cubic-bezier(0.3, 0.7, 0.3, 1)',
      },
      { transform: 'none' },
    ],
  };
}

export function OpenEnvelope({ from, closing, onCloseRequest, onClosed }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const message = useRef<HTMLParagraphElement>(null);
  const animations = useRef<Animation[]>([]);
  const [still] = useState(prefersReducedMotion);
  const [opened, setOpened] = useState(false);

  useLayoutEffect(() => {
    const element = dialog.current;
    if (!element || element.open) return;
    element.showModal();
    const part = (name: string) => element.querySelector(`[data-part="${name}"]`);
    if (still) {
      const fade = part('card')?.animate({ opacity: [0, 1] }, { duration: FADE, fill: 'both' });
      animations.current = fade ? [fade] : [];
    } else {
      const to = part('envelope')?.getBoundingClientRect();
      if (!to) return;
      animations.current = Object.entries(steps(from, to)).flatMap(([name, keyframes]) => {
        const animation = part(name)?.animate(keyframes, { duration: DURATION, fill: 'both' });
        return animation ? [animation] : [];
      });
    }
    const [first] = animations.current;
    if (first) first.onfinish = () => setOpened(true);
  }, [from, still]);

  useEffect(() => {
    if (opened) message.current?.focus({ preventScroll: true });
  }, [opened]);

  useEffect(() => {
    if (!closing) return;
    // Closing the dialog also gives the focus back to the envelope on the shelf.
    const finish = () => {
      dialog.current?.close();
      onClosed();
    };
    const [first] = animations.current;
    if (!first) {
      finish();
      return;
    }
    first.onfinish = finish;
    for (const animation of animations.current) {
      animation.updatePlaybackRate(-1.5);
      animation.play();
    }
  }, [closing, onClosed]);

  const closeWhenOutside = (event: MouseEvent) => {
    if (!(event.target as Element).closest('[data-inside]')) onCloseRequest();
  };

  return (
    <dialog
      ref={dialog}
      className={styles.view}
      data-closing={closing || undefined}
      aria-label="Envelope"
      onClick={closeWhenOutside}
      onCancel={(event) => {
        event.preventDefault();
        onCloseRequest();
      }}
    >
      <div className={styles.envelope} data-part="envelope">
        {!still && (
          <svg className={styles.back} viewBox={VIEW_BOX} data-inside aria-hidden>
            <Back />
            <g className={styles.openFlap} data-part="openFlap">
              <OpenFlap />
            </g>
          </svg>
        )}
        <div className={styles.card} data-part="card" data-inside aria-hidden={!opened}>
          <p ref={message} tabIndex={-1}>
            Love you - H
          </p>
        </div>
        {!still && (
          <svg className={styles.front} viewBox={VIEW_BOX} aria-hidden>
            <g data-inside>
              <Pocket />
            </g>
            <g className={styles.closedFlap} data-part="closedFlap">
              <ClosedFlap />
            </g>
          </svg>
        )}
      </div>
    </dialog>
  );
}

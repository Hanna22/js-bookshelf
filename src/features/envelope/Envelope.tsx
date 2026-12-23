import { useRef } from 'react';
import { Back, ClosedFlap, Pocket, VIEW_BOX } from './drawing';
import styles from './Envelope.module.css';
import { OpenEnvelope } from './OpenEnvelope';
import { useEnvelope } from './useEnvelope';

/** Stands behind the mug, inside the room that the shelf keeps for the mug. */
export function Envelope() {
  const button = useRef<HTMLButtonElement>(null);
  const { from, closing, open, requestClose, finishClosing } = useEnvelope(button);

  return (
    <>
      <button
        ref={button}
        type="button"
        className={styles.envelope}
        data-away={from !== null || undefined}
        aria-label="Envelope"
        aria-haspopup="dialog"
        onClick={open}
      >
        <svg viewBox={VIEW_BOX} aria-hidden>
          <Back />
          <Pocket />
          <ClosedFlap />
        </svg>
      </button>
      {from && (
        <OpenEnvelope
          from={from}
          closing={closing}
          onCloseRequest={requestClose}
          onClosed={finishClosing}
        />
      )}
    </>
  );
}

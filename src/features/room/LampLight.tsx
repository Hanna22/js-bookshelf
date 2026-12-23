import { useLayoutEffect, useRef } from 'react';
import type { Layout } from '../../domain/layout';
import styles from './Room.module.css';

/** Darkens the room in the evening, except around the lamp. */
export function LampLight({ evening, layout }: { evening: boolean; layout: Layout | null }) {
  const light = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const element = light.current;
    const lamp = element?.parentElement?.querySelector('[data-lamp]')?.getBoundingClientRect();
    if (!element || !lamp) return;
    const room = element.getBoundingClientRect();
    element.style.setProperty('--lamp-x', `${lamp.left + lamp.width / 2 - room.left}px`);
    element.style.setProperty('--lamp-y', `${lamp.top + lamp.height * 0.36 - room.top}px`);
  }, [layout, evening]);

  return (
    <div ref={light} className={styles.lamplight} data-on={evening || undefined} aria-hidden />
  );
}

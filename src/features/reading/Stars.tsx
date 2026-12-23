import styles from './ReadingView.module.css';

const STAR =
  'M12 2.200 15 8.700l7 .9-5.200 4.900 1.400 7L12 18.100 5.800 21.500l1.400-7L2 9.600l7-.9Z';

export function Stars({ rating }: { rating: number }) {
  return (
    <span className={styles.stars} role="img" aria-label={`Rated ${rating} out of 5 by J`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <svg key={star} viewBox="0 0 24 24" data-filled={star <= rating || undefined}>
          <path d={STAR} />
        </svg>
      ))}
    </span>
  );
}

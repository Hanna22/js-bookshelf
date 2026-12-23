import styles from './SearchField.module.css';

interface Props {
  query: string;
  matches: number | null;
  onChange: (query: string) => void;
}

const describe = (matches: number) => {
  if (matches === 0) return 'No book found';
  return matches === 1 ? '1 book found' : `${matches} books found`;
};

export function SearchField({ query, matches, onChange }: Props) {
  return (
    <div className={styles.search} role="search">
      <input
        type="search"
        className={styles.field}
        value={query}
        placeholder="Find a book"
        aria-label="Find a book by title or author"
        autoComplete="off"
        spellCheck={false}
        enterKeyHint="search"
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === 'Escape') onChange('');
          if (event.key === 'Enter') event.currentTarget.blur();
        }}
      />
      <span role="status" className={matches === 0 ? styles.nothing : 'visually-hidden'}>
        {matches === null ? '' : describe(matches)}
      </span>
    </div>
  );
}

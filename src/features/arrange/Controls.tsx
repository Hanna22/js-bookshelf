import { SearchField } from '../search/SearchField';
import styles from './Controls.module.css';

interface Props {
  arranging: boolean;
  changed: boolean;
  query: string;
  matches: number | null;
  onQueryChange: (query: string) => void;
  onArrangingChange: (arranging: boolean) => void;
  onRestore: () => void;
  onShare: () => void;
}

export function Controls(props: Props) {
  const { arranging, changed, query, matches } = props;
  return (
    <>
      {arranging ? (
        <p id="arranging-help" className={styles.help}>
          <span className={styles.withMouse}>Drag to move a book, click to turn it.</span>
          <span className={styles.withTouch}>Hold and drag. Tap to turn.</span>
          <span className="visually-hidden">
            With a keyboard: Space picks a book up, the arrow keys move it, Space puts it down and
            Escape cancels. Enter turns it face-out or spine-out.
          </span>
        </p>
      ) : (
        <SearchField query={query} matches={matches} onChange={props.onQueryChange} />
      )}
      <div className={styles.actions}>
        {arranging && changed && (
          <button type="button" onClick={props.onRestore}>
            Put everything back
          </button>
        )}
        <button type="button" onClick={() => props.onArrangingChange(!arranging)}>
          {arranging ? 'Done' : 'Rearrange'}
        </button>
        {!arranging && (
          <button type="button" onClick={props.onShare}>
            Share
          </button>
        )}
      </div>
    </>
  );
}

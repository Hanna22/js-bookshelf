import library from '../data/library.json';

/** Placeholder that proves the deploy pipeline works. Replaced in milestone 1 of SPEC.md. */
export function App() {
  return (
    <main>
      <h1>J’s Bookshelf</h1>
      <p>{library.length} books are being unpacked.</p>
    </main>
  );
}

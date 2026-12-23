import { idOf, LibraryError, parseLibrary } from '../../src/domain/library';
import { slugify } from '../../src/domain/text';
import { removeBook } from '../../src/domain/arrangement';
import { readLibrary, readShelves, writeLibrary, writeShelves } from './files';
import { syncBooks } from './sync';

const USAGE = `Use one of:
  npm run books:add -- "Title" "Author"
  npm run books:remove -- "Title"
  npm run books:sync`;

async function add(title: string, author: string): Promise<void> {
  writeLibrary(parseLibrary([...readLibrary(), { title, author, comment: '' }]));
  await syncBooks();
}

async function remove(title: string): Promise<void> {
  const id = slugify(title);
  const entries = readLibrary();
  const remaining = entries.filter((entry) => idOf(entry) !== id);
  if (remaining.length === entries.length)
    throw new LibraryError([`“${title}”: is not in the list`]);
  writeLibrary(remaining);
  const shelves = readShelves();
  if (shelves.length > 0) writeShelves(removeBook(shelves, id));
  await syncBooks();
}

const [command, title, author] = process.argv.slice(2);
try {
  if (command === 'sync') await syncBooks();
  else if (command === 'add' && title && author) await add(title, author);
  else if (command === 'remove' && title) await remove(title);
  else throw new Error(USAGE);
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
}

import { existsSync, mkdirSync } from 'node:fs';
import sharp, { type OverlayOptions } from 'sharp';
import { idOf } from '../../src/domain/library';
import { coverPath, readGenerated, readLibrary } from './files';

const COLUMNS = 7;
const ROWS = 3;
const CELL = { width: 230, height: 350, image: 290 };
const OUTPUT = '.screenshots';

const escape = (text: string) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;');

const generated = new Map(readGenerated().map((book) => [book.id, book]));
const entries = readLibrary();
mkdirSync(OUTPUT, { recursive: true });

for (let page = 0; page * COLUMNS * ROWS < entries.length; page++) {
  const layers: OverlayOptions[] = [];
  const onPage = entries.slice(page * COLUMNS * ROWS, (page + 1) * COLUMNS * ROWS);
  for (const [index, entry] of onPage.entries()) {
    const left = (index % COLUMNS) * CELL.width;
    const top = Math.floor(index / COLUMNS) * CELL.height;
    const id = idOf(entry);
    const book = generated.get(id);
    if (existsSync(coverPath(id))) {
      const input = await sharp(coverPath(id))
        .resize({ width: CELL.width - 20, height: CELL.image, fit: 'inside' })
        .toBuffer();
      layers.push({ input, left: left + 10, top: top + 6 });
    }
    const size = book?.coverSize ? `${book.coverSize.width}×${book.coverSize.height}` : 'no cover';
    const swatches = Object.values(book?.colours ?? {})
      .map(
        (colour, i) => `<rect x="${6 + i * 18}" y="34" width="16" height="12" fill="${colour}"/>`,
      )
      .join('');
    const label = `<svg width="${CELL.width}" height="50" font-family="Helvetica" font-size="12">
      <text x="6" y="13">${escape(entry.title.slice(0, 36))}</text>
      <text x="6" y="28" fill="#666">${size} ${book?.coverSource ?? ''}</text>${swatches}</svg>`;
    layers.push({ input: Buffer.from(label), left, top: top + CELL.image + 8 });
  }
  const file = `${OUTPUT}/covers-${page + 1}.png`;
  await sharp({
    create: {
      width: COLUMNS * CELL.width,
      height: ROWS * CELL.height,
      channels: 3,
      background: '#fff',
    },
  })
    .composite(layers)
    .png()
    .toFile(file);
  console.log(file);
}

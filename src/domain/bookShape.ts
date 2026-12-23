import { CREAM, readableOn } from './colour';
import type { Book } from './library';
import { hash } from './text';

export type Typeface =
  'garamond' | 'oswald' | 'playfair' | 'josefin' | 'bebas' | 'fraunces' | 'archivo';

export type SpineDesign = 'plain' | 'bands' | 'label' | 'block' | 'cap' | 'frame';

export interface SpineText {
  lines: string[];
  size: number;
}

/** How a book looks on the shelf. Sizes are in shelf units; a paperback is about 200 tall. */
export interface BookShape {
  id: string;
  height: number;
  thickness: number;
  coverWidth: number;
  background: string;
  text: string;
  accent: string;
  onAccent: string;
  typeface: Typeface;
  uppercase: boolean;
  design: SpineDesign;
  material: 'paper' | 'cloth' | 'gloss';
  authorFirst: boolean;
  title: SpineText;
  author: SpineText;
}

/** Average letter width relative to the font size, as [mixed case, capitals]. */
const LETTER_WIDTH: Record<Typeface, [number, number]> = {
  garamond: [0.47, 0.7],
  oswald: [0.45, 0.53],
  playfair: [0.53, 0.74],
  josefin: [0.57, 0.7],
  bebas: [0.42, 0.42],
  fraunces: [0.55, 0.74],
  archivo: [0.47, 0.63],
};

const ROOMY: Typeface[] = ['garamond', 'oswald', 'playfair', 'josefin', 'bebas', 'fraunces'];
const NARROW: Typeface[] = ['oswald', 'bebas', 'archivo', 'garamond'];
const DESIGNS: SpineDesign[] = ['plain', 'bands', 'label', 'block', 'cap', 'frame', 'plain'];
const MATERIALS: BookShape['material'][] = ['paper', 'gloss', 'cloth', 'paper'];

const CLOTH: [background: string, accent: string][] = [
  ['#6b2f2a', '#c9a15a'],
  ['#2f4a3e', '#c9a15a'],
  ['#2c3e57', '#d3b377'],
  ['#5a4632', '#d8c08c'],
];

const TYPICAL_PAGES = 300;
const TYPICAL_COVER_RATIO = 0.65;
const TITLE_SHARE = 0.66;
const AUTHOR_SHARE = 0.31;

/** Height that is not free for lettering: the margins and the mark, and what each design draws. */
const MARGINS = 34;
const DRAWN: Record<SpineDesign, number> = {
  plain: 0,
  bands: 12,
  label: 22,
  block: 12,
  cap: 15,
  frame: 0,
};

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/** A steady choice per book and per trait, so that traits vary independently. */
const pick = <T>(options: readonly [T, ...T[]] | T[], id: string, trait: string): T =>
  options[hash(`${trait}:${id}`) % options.length] as T;

const fraction = (id: string, trait: string) => (hash(`${trait}:${id}`) % 1000) / 1000;

const spineTitle = (title: string) => title.replace(/:.*$/, '').trim();

/** Splits into two lines of about the same length. */
function inTwoLines(title: string): string[] {
  const words = title.split(' ');
  const splits = words.slice(1).map((_, i) => {
    const lines = [words.slice(0, i + 1).join(' '), words.slice(i + 1).join(' ')];
    return { lines, longest: Math.max(...lines.map((line) => line.length)) };
  });
  return splits.sort((a, b) => a.longest - b.longest)[0]?.lines ?? [title];
}

function fit(lines: string[], length: number, thickness: number, letterWidth: number): SpineText {
  const longest = Math.max(...lines.map((line) => line.length));
  const byLength = length / (longest * letterWidth);
  const byThickness = lines.length === 1 ? thickness * 0.6 : thickness * 0.38;
  return { lines, size: Math.round(clamp(Math.min(byLength, byThickness), 7, 24) * 10) / 10 };
}

function fitTitle(title: string, length: number, thickness: number, width: number): SpineText {
  const single = fit([title], length, thickness, width);
  const double = fit(inTwoLines(title), length, thickness, width);
  return double.size > single.size ? double : single;
}

function fitAuthor(author: string, length: number, thickness: number, width: number): SpineText {
  const largest = Math.min(thickness * 0.4, 13);
  const surname = author.split(' ').at(-1) ?? author;
  const full = fit([author], length, thickness, width);
  const chosen = full.size >= 9.5 ? full : fit([surname], length, thickness, width);
  return { ...chosen, size: Math.min(chosen.size, largest) };
}

export function shapeOf(book: Book): BookShape {
  const { id } = book;
  const title = spineTitle(book.title);
  const isLong = title.length > 20;

  const typeface = pick(isLong ? NARROW : ROOMY, id, 'typeface');
  const uppercase = typeface === 'bebas' || (!isLong && fraction(id, 'case') < 0.45);
  const design = pick(DESIGNS, id, 'design');
  const height = Math.round(182 + fraction(id, 'height') * 34);
  const thickness = Math.round(
    clamp(19 + (book.pages ?? TYPICAL_PAGES) * 0.058, isLong ? 42 : 32, 68),
  );

  const [cloth, thread] = pick(CLOTH, id, 'cloth');
  const colours = book.colours ?? { background: cloth, text: CREAM, accent: thread };
  const ratio = book.cover ? book.cover.width / book.cover.height : TYPICAL_COVER_RATIO;
  const free = height - MARGINS - DRAWN[design];
  const letterWidth = LETTER_WIDTH[typeface];
  const titleWidth = letterWidth[uppercase ? 1 : 0];

  return {
    id,
    height,
    thickness,
    coverWidth: Math.round(height * ratio),
    ...colours,
    onAccent: readableOn(colours.accent, [colours.background, colours.text]),
    typeface,
    uppercase,
    design,
    material: book.cover ? pick(MATERIALS, id, 'material') : 'cloth',
    authorFirst: fraction(id, 'order') < 0.3,
    title: fitTitle(title, free * TITLE_SHARE, thickness, titleWidth),
    author: fitAuthor(book.author, free * AUTHOR_SHARE, thickness, letterWidth[1]),
  };
}

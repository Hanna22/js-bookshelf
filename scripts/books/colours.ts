import sharp from 'sharp';
import { contrast as contrastOf, readableOn } from '../../src/domain/colour';
import type { BookColours } from '../../src/domain/library';

type Rgb = [number, number, number];

interface Swatch {
  colour: Rgb;
  weight: number;
}

const INK: Rgb = [30, 24, 20];
const READABLE = 4.5;
const SAMPLE_WIDTH = 60;
const CLUSTERS = 6;

const toHex = (colour: Rgb) =>
  `#${colour.map((channel) => Math.round(channel).toString(16).padStart(2, '0')).join('')}`;

const distance = (a: Rgb, b: Rgb) =>
  Math.hypot((a[0] - b[0]) * 0.55, (a[1] - b[1]) * 0.77, (a[2] - b[2]) * 0.34);

const contrast = (a: Rgb, b: Rgb) => contrastOf(toHex(a), toHex(b));

const brightness = ([r, g, b]: Rgb) => 0.3 * r + 0.59 * g + 0.11 * b;

const saturation = (colour: Rgb) => Math.max(...colour) - Math.min(...colour);

/** Groups the pixels by likeness (k-means, started from evenly spaced brightness levels). */
function group(pixels: Swatch[]): Swatch[] {
  const sorted = [...pixels].sort((a, b) => brightness(a.colour) - brightness(b.colour));
  let centres = Array.from(
    { length: CLUSTERS },
    (_, i) => sorted[Math.floor(((i + 0.5) / CLUSTERS) * sorted.length)]?.colour ?? INK,
  );
  let swatches: Swatch[] = [];
  for (let round = 0; round < 12; round++) {
    const sums = centres.map(() => ({ total: [0, 0, 0] as Rgb, weight: 0 }));
    for (const { colour, weight } of pixels) {
      const distances = centres.map((centre) => distance(centre, colour));
      const sum = sums[distances.indexOf(Math.min(...distances))];
      if (!sum) continue;
      colour.forEach((channel, i) => (sum.total[i as 0 | 1 | 2] += channel * weight));
      sum.weight += weight;
    }
    swatches = sums
      .filter(({ weight }) => weight > 0)
      .map(({ total, weight }) => ({
        colour: total.map((channel) => channel / weight) as Rgb,
        weight,
      }));
    centres = swatches.map(({ colour }) => colour);
  }
  return swatches.sort((a, b) => b.weight - a.weight);
}

/** Picks spine colours from the cover: its main colour, with readable lettering from the same cover. */
export function chooseColours(swatches: Swatch[]): BookColours {
  const total = swatches.reduce((sum, { weight }) => sum + weight, 0);
  const visible = swatches.filter(({ weight }) => weight / total > 0.015);
  const vividness = ({ colour, weight }: Swatch) => weight * (0.5 + saturation(colour) / 110);
  const background = [...visible].sort((a, b) => vividness(b) - vividness(a))[0]?.colour ?? INK;

  const lettering = visible
    .filter(({ colour }) => contrast(colour, background) >= READABLE)
    .sort(
      (a, b) =>
        contrast(b.colour, background) +
        saturation(b.colour) / 40 -
        (contrast(a.colour, background) + saturation(a.colour) / 40),
    )[0]?.colour;

  const accent = visible
    .filter(
      ({ colour }) => distance(colour, background) > 28 && distance(colour, lettering ?? INK) > 28,
    )
    .sort((a, b) => saturation(b.colour) - saturation(a.colour))[0]?.colour;

  const text = lettering ? toHex(lettering) : readableOn(toHex(background), []);
  return { background: toHex(background), text, accent: accent ? toHex(accent) : text };
}

export async function sampleColours(image: Buffer): Promise<BookColours> {
  const { data, info } = await sharp(image)
    .resize({ width: SAMPLE_WIDTH })
    .removeAlpha()
    .toColourspace('srgb')
    .raw()
    .toBuffer({ resolveWithObject: true });

  const pixels: Swatch[] = [];
  for (let i = 0; i < data.length; i += info.channels) {
    const x = (i / info.channels) % info.width;
    // A real spine continues the colour at the binding edge of the cover.
    const weight = x < info.width * 0.12 ? 2.5 : 1;
    pixels.push({ colour: [data[i] ?? 0, data[i + 1] ?? 0, data[i + 2] ?? 0], weight });
  }
  return chooseColours(group(pixels));
}

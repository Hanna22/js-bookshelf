/** Draws the wood and plaster textures: npx tsx scripts/images/textures.ts */
import sharp from 'sharp';

const OUTPUT = 'src/assets/textures';

const noise = (width: number, height: number, frequency: string, matrix: string, seed: number) =>
  Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
    <filter id="n" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
      <feTurbulence type="fractalNoise" baseFrequency="${frequency}" numOctaves="5" seed="${seed}" stitchTiles="stitch"/>
      <feColorMatrix values="${matrix}"/>
    </filter>
    <rect width="100%" height="100%" filter="url(#n)"/>
  </svg>`);

/** Dark strokes on a transparent ground, so that one texture suits every wood tone. */
const strokes = (strength: number, threshold: number) =>
  `0 0 0 0 0.16  0 0 0 0 0.07  0 0 0 0 0.02  ${strength} 0 0 0 ${threshold}`;

const canvas = (width: number, height: number) =>
  sharp({ create: { width, height, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } });

/** Mirrors the texture in both directions, so that repeating it leaves no seams. */
async function save(name: string, layers: Buffer[], width: number, height: number) {
  const tile = await canvas(width, height)
    .composite(layers.map((input) => ({ input })))
    .png()
    .toBuffer();
  const flopped = await sharp(tile).flop().toBuffer();
  await canvas(width * 2, height * 2)
    .composite([
      { input: tile, left: 0, top: 0 },
      { input: flopped, left: width, top: 0 },
      { input: await sharp(tile).flip().toBuffer(), left: 0, top: height },
      { input: await sharp(flopped).flip().toBuffer(), left: width, top: height },
    ])
    .webp({ quality: 60, alphaQuality: 60 })
    .toFile(`${OUTPUT}/${name}.webp`);
}

await save(
  'wood',
  [
    noise(1024, 256, '0.0025 0.09', strokes(1.9, -0.72), 4),
    noise(1024, 256, '0.006 0.42', strokes(1.5, -0.62), 11),
  ],
  1024,
  256,
);
await save('plaster', [noise(256, 256, '0.4', strokes(0.42, -0.17), 7)], 256, 256);
await save('cloth', [noise(128, 128, '0.75 0.55', strokes(1.1, -0.42), 3)], 128, 128);

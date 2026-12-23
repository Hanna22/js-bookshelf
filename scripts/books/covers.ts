import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import sharp from 'sharp';
import type { GeneratedBook } from '../../src/domain/library';
import type { Candidate } from './candidate';
import { sampleColours } from './colours';
import { COVERS, coverPath } from './files';
import { fetchRaw } from './http';

const LONG_EDGE = 600;
const SMALLEST_WIDTH = 180;
const BLANK_VARIATION = 4;

type CoverFields = Pick<GeneratedBook, 'coverSource' | 'coverSize' | 'colours' | 'suppliedCover'>;

/** Saves the cover for the web. Sharp leaves out hidden photo data unless asked to keep it. */
async function saveCover(id: string, image: Buffer): Promise<Omit<CoverFields, 'coverSource'>> {
  const { data, info } = await sharp(image)
    .rotate()
    .resize({ width: LONG_EDGE, height: LONG_EDGE, fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 82 })
    .toBuffer({ resolveWithObject: true });
  mkdirSync(COVERS, { recursive: true });
  writeFileSync(coverPath(id), data);
  return {
    coverSize: { width: info.width, height: info.height },
    colours: await sampleColours(data),
  };
}

async function isUsable(image: Buffer): Promise<boolean> {
  try {
    const { width, height } = await sharp(image).metadata();
    const { channels } = await sharp(image).stats();
    const looksLikeBook = height > width * 1.1 && height < width * 2;
    return (
      width >= SMALLEST_WIDTH &&
      looksLikeBook &&
      channels.some(({ stdev }) => stdev > BLANK_VARIATION)
    );
  } catch {
    return false;
  }
}

export async function downloadCover(
  id: string,
  candidates: Candidate[],
): Promise<CoverFields | null> {
  for (const { coverUrl, source } of candidates) {
    const image = coverUrl ? await fetchRaw(coverUrl) : null;
    if (image && (await isUsable(image))) {
      return { coverSource: source, ...(await saveCover(id, image)) };
    }
  }
  return null;
}

const fingerprint = (image: Buffer) =>
  createHash('sha256').update(image).digest('hex').slice(0, 16);

export const fingerprintOf = (path: string) => fingerprint(readFileSync(path));

/** Uses an image from this repository. The original is published too, so it is cleaned as well. */
export async function useSuppliedCover(id: string, path: string): Promise<CoverFields> {
  const original = readFileSync(path);
  const { exif, xmp, iptc } = await sharp(original).metadata();
  const image = (exif ?? xmp ?? iptc) ? await sharp(original).rotate().toBuffer() : original;
  if (image !== original) {
    writeFileSync(path, image);
  }
  return {
    coverSource: 'supplied',
    suppliedCover: fingerprint(image),
    ...(await saveCover(id, image)),
  };
}

export const removeCover = (id: string) => rmSync(coverPath(id), { force: true });

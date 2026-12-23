import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';

const CACHE = '.cache';
const PAUSE = 1500;
const ATTEMPTS = 3;
const HEADERS = { 'User-Agent': 'book-metadata-sync/1.0' };

let lastRequest = 0;

/** One request at a time, with a pause in between and longer waits after a failure. */
async function download(url: string): Promise<Buffer | null> {
  for (let attempt = 1; attempt <= ATTEMPTS; attempt++) {
    await sleep(Math.max(0, lastRequest + PAUSE * attempt ** 2 - Date.now()));
    try {
      const response = await fetch(url, { headers: HEADERS, signal: AbortSignal.timeout(30_000) });
      if (response.ok) return Buffer.from(await response.arrayBuffer());
      if (response.status < 500 && response.status !== 429 && response.status !== 403) return null;
    } catch {
      // A network error is worth another attempt, like any temporary failure.
    } finally {
      lastRequest = Date.now();
    }
  }
  return null;
}

/** Returns the raw response, or null when the source has no answer. */
export async function fetchRaw(url: string): Promise<Buffer | null> {
  const file = join(CACHE, createHash('sha256').update(url).digest('hex'));
  if (existsSync(file)) return readFileSync(file);

  const body = await download(url);
  if (body) {
    mkdirSync(CACHE, { recursive: true });
    writeFileSync(file, body);
  }
  return body;
}

export async function fetchJson(url: string): Promise<unknown> {
  const body = await fetchRaw(url);
  if (!body) return null;
  try {
    return JSON.parse(body.toString('utf8'));
  } catch {
    return null;
  }
}

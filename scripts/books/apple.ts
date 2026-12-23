import { z } from 'zod';
import type { Source } from './candidate';
import { fetchJson } from './http';
import { isSameBook, looksEnglish } from './matching';

const STORES = ['gb', 'us'];

const resultSchema = z.object({
  results: z.array(
    z.object({
      trackName: z.string(),
      artistName: z.string(),
      artworkUrl100: z.string().optional(),
      description: z.string().optional(),
    }),
  ),
});

/** Apple scales artwork to fit the size in its file name and keeps the proportions. */
const largeArtwork = (url: string) => url.replace(/\/\d+x\d+bb\./, '/1200x1200bb.');

export const searchApple: Source = async (entry) => {
  for (const country of STORES) {
    const query = new URLSearchParams({
      term: `${entry.title} ${entry.author}`,
      entity: 'ebook',
      country,
      limit: '15',
    });
    const answer = await fetchJson(`https://itunes.apple.com/search?${query}`);
    const editions = (resultSchema.safeParse(answer).data?.results ?? [])
      .filter((item) => isSameBook(entry, { title: item.trackName, author: item.artistName }))
      .filter((item) => item.description && looksEnglish(item.description));

    if (editions.length > 0) {
      return editions.map((item) => ({
        source: 'apple',
        title: item.trackName,
        author: item.artistName,
        coverUrl: item.artworkUrl100 ? largeArtwork(item.artworkUrl100) : null,
        blurb: item.description ?? null,
        isbn: null,
        pages: null,
      }));
    }
  }
  return [];
};

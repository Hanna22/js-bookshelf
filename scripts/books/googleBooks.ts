import { z } from 'zod';
import type { Source } from './candidate';
import { fetchJson } from './http';
import { isSameBook } from './matching';

const volumesSchema = z.object({
  items: z
    .array(
      z.object({
        volumeInfo: z.object({
          title: z.string(),
          authors: z.array(z.string()).optional(),
          description: z.string().optional(),
          pageCount: z.number().optional(),
          imageLinks: z.object({ thumbnail: z.string().optional() }).optional(),
          industryIdentifiers: z
            .array(z.object({ type: z.string(), identifier: z.string() }))
            .optional(),
        }),
      }),
    )
    .optional(),
});

export const searchGoogleBooks: Source = async (entry) => {
  const query = new URLSearchParams({
    q: `intitle:"${entry.title}" inauthor:"${entry.author}"`,
    langRestrict: 'en',
    maxResults: '5',
  });
  const answer = await fetchJson(`https://www.googleapis.com/books/v1/volumes?${query}`);
  return (volumesSchema.safeParse(answer).data?.items ?? [])
    .map(({ volumeInfo }) => volumeInfo)
    .filter((book) =>
      isSameBook(entry, { title: book.title, author: book.authors?.join(', ') ?? '' }),
    )
    .map((book) => ({
      source: 'google-books',
      title: book.title,
      author: book.authors?.join(', ') ?? '',
      coverUrl: book.imageLinks?.thumbnail?.replace(/^http:/, 'https:') ?? null,
      blurb: book.description ?? null,
      isbn: book.industryIdentifiers?.find(({ type }) => type === 'ISBN_13')?.identifier ?? null,
      pages: book.pageCount || null,
    }));
};

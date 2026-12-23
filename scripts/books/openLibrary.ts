import { z } from 'zod';
import type { Candidate, Source } from './candidate';
import { fetchJson } from './http';
import { isSameBook } from './matching';

const SITE = 'https://openlibrary.org';

const editionFields = {
  title: z.string(),
  cover_i: z.number().optional(),
  isbn: z.array(z.string()).optional(),
};

const searchSchema = z.object({
  docs: z.array(
    z.object({
      ...editionFields,
      key: z.string(),
      author_name: z.array(z.string()).optional(),
      number_of_pages_median: z.number().optional(),
      editions: z.object({ docs: z.array(z.object(editionFields)) }).optional(),
    }),
  ),
});

const pinnedSchema = z.object({
  covers: z.array(z.number()).optional(),
  number_of_pages: z.number().optional(),
});

const workSchema = z.object({
  description: z.union([z.string(), z.object({ value: z.string() })]).optional(),
});

const coverUrl = (id: number | undefined) =>
  id && id > 0 ? `https://covers.openlibrary.org/b/id/${id}-L.jpg?default=false` : null;

async function fetchDescription(workKey: string): Promise<string | null> {
  const { data } = workSchema.safeParse(await fetchJson(`${SITE}${workKey}.json`));
  const description = data?.description;
  return (typeof description === 'string' ? description : description?.value) ?? null;
}

export const searchOpenLibrary: Source = async ({ title, author, isbn }) => {
  const query = new URLSearchParams({
    title,
    author,
    lang: 'en',
    limit: '5',
    fields:
      'key,title,author_name,cover_i,number_of_pages_median,editions,editions.title,editions.cover_i,editions.isbn',
  });
  const { data } = searchSchema.safeParse(await fetchJson(`${SITE}/search.json?${query}`));
  const work = data?.docs.find((doc) =>
    isSameBook({ title, author }, { title: doc.title, author: doc.author_name?.join(', ') ?? '' }),
  );
  const pinned = isbn
    ? pinnedSchema.safeParse(await fetchJson(`${SITE}/isbn/${isbn}.json`)).data
    : undefined;
  if (!work && !pinned) return [];

  const edition = work?.editions?.docs[0];
  const found: Candidate = {
    source: 'open-library',
    title: work?.title ?? title,
    author: work?.author_name?.join(', ') ?? author,
    coverUrl: coverUrl(pinned?.covers?.[0] ?? edition?.cover_i ?? work?.cover_i),
    blurb: work ? await fetchDescription(work.key) : null,
    isbn: isbn ?? edition?.isbn?.find((value) => value.length === 13) ?? null,
    pages: pinned?.number_of_pages ?? work?.number_of_pages_median ?? null,
  };
  return [found];
};

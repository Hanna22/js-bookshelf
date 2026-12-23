import { z } from 'zod';
import { slugify } from './text';

// Zod would otherwise try to compile code, which the content policy of the page forbids.
z.config({ jitless: true });

const filled = z.string().trim().min(1, 'must not be empty');

const entrySchema = z.strictObject({
  title: filled,
  author: filled,
  series: filled.optional(),
  rating: z
    .number()
    .int('must be a whole number')
    .min(1, 'must be from 1 to 5')
    .max(5, 'must be from 1 to 5')
    .optional(),
  comment: z.string().optional(),
  isbn: z
    .string()
    .regex(/^(?:\d{9}[\dXx]|\d{13})$/, 'must be 10 or 13 digits without dashes')
    .optional(),
  cover: filled.optional(),
  blurb: filled.optional(),
});

export type LibraryEntry = z.infer<typeof entrySchema>;

const colour = z.string().regex(/^#[\da-f]{6}$/);

const coloursSchema = z.object({ background: colour, text: colour, accent: colour });

export type BookColours = z.infer<typeof coloursSchema>;

const generatedBookSchema = z.object({
  id: z.string(),
  isbn: z.string().nullable(),
  pages: z.number().int().positive().nullable(),
  blurb: z.string().nullable(),
  blurbSource: z.enum(['apple', 'open-library', 'google-books', 'written']).nullable(),
  coverSource: z.enum(['apple', 'open-library', 'google-books', 'supplied']).nullable(),
  /** Fingerprint of a supplied cover, so that replacing the image is noticed. */
  suppliedCover: z.string().optional(),
  coverSize: z
    .object({ width: z.number().int().positive(), height: z.number().int().positive() })
    .nullable(),
  colours: coloursSchema.nullable(),
});

export type GeneratedBook = z.infer<typeof generatedBookSchema>;

export interface Book {
  id: string;
  title: string;
  author: string;
  seriesNumber: string | null;
  rating: number | null;
  comment: string | null;
  blurb: string | null;
  pages: number | null;
  cover: { width: number; height: number } | null;
  colours: BookColours | null;
}

export class LibraryError extends Error {
  constructor(problems: string[]) {
    super(`data/library.json needs a correction:\n${problems.map((p) => `  ${p}`).join('\n')}`);
    this.name = 'LibraryError';
  }
}

const nameOf = (raw: unknown, index: number) => {
  const { title } = z.object({ title: filled }).safeParse(raw).data ?? {};
  return title ? `“${title}”` : `Book number ${index + 1}`;
};

/** Reads the edited book list. Every problem names the book it is about. */
export function parseLibrary(json: unknown): LibraryEntry[] {
  const list = z.array(z.unknown()).safeParse(json);
  if (!list.success) throw new LibraryError(['The file must be a list of books.']);

  const problems: string[] = [];
  const entries: LibraryEntry[] = [];
  const titlesById = new Map<string, string>();

  list.data.forEach((raw, index) => {
    const result = entrySchema.safeParse(raw);
    if (!result.success) {
      const reasons = result.error.issues.map(({ path, message }) =>
        path.length > 0 ? `${path.join('.')} ${message}` : message,
      );
      problems.push(`${nameOf(raw, index)}: ${reasons.join('; ')}`);
      return;
    }
    const id = slugify(result.data.title);
    if (id === '') {
      problems.push(`${nameOf(raw, index)}: title must contain a letter or a number`);
    } else if (titlesById.has(id)) {
      problems.push(`“${result.data.title}”: is in the list twice`);
    }
    titlesById.set(id, result.data.title);
    entries.push(result.data);
  });

  if (problems.length > 0) throw new LibraryError(problems);
  return entries;
}

export function parseGenerated(json: unknown): GeneratedBook[] {
  return z.array(generatedBookSchema).parse(json);
}

export const idOf = (entry: Pick<LibraryEntry, 'title'>) => slugify(entry.title);

/** Combines what a person wrote with what was fetched. The person always wins. */
export function combine(entries: LibraryEntry[], generated: GeneratedBook[]): Book[] {
  const fetched = new Map(generated.map((book) => [book.id, book]));
  return entries.map((entry) => {
    const id = idOf(entry);
    const found = fetched.get(id);
    return {
      id,
      title: entry.title,
      author: entry.author,
      seriesNumber: entry.series?.match(/#(\d+)/)?.[1] ?? null,
      rating: entry.rating ?? null,
      comment: entry.comment?.trim() || null,
      blurb: entry.blurb ?? found?.blurb ?? null,
      pages: found?.pages ?? null,
      cover: found?.coverSize ?? null,
      colours: found?.colours ?? null,
    };
  });
}

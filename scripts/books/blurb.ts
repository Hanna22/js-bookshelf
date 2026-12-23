const MAX_WORDS = 120;

const ENTITIES: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
};

const MARKETING =
  /bestsell|best-sell|#\s?1|number one|no\. ?1|\baward|\bprize|shortlisted|longlisted|winner of|book club|book of the (?:year|month)|a? ?most anticipated|must-read|copies|major (?:motion|film|tv|new)|netflix|\bhbo\b|\bhulu\b|film adaptation|new york times|sunday times|the times|guardian|usa today|\bnpr\b|perfect for fans|from the author|author of|goodreads|tiktok|★|\*\*|^\*|praise for|reviews?:?$|pre-?order|this edition|includes? (?:an?|the) (?:excerpt|extract)|readers (?:love|are)|copyright|©|isbn|translated (?:from|by)|now available|also by|don.t miss|instant|sensation|\be-?books?\b/i;

const END_OF_BLURB =
  /^(?:about the author|praise|reviews?|what readers|readers (?:love|are)|critics)/i;

const QUOTE_OR_CREDIT = /^['"‘“«—–-]/;

function toParagraphs(html: string): string[] {
  return html
    .replace(/<br\s*\/?>|<\/?(?:p|div|li|ul|h\d)[^>]*>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&#x([\da-f]+);/gi, (_, code: string) => String.fromCodePoint(parseInt(code, 16)))
    .replace(/&#(\d+);/g, (_, code: string) => String.fromCodePoint(Number(code)))
    .replace(/&(\w+);/g, (whole, name: string) => ENTITIES[name] ?? whole)
    .split('\n')
    .map((line) => line.replace(/\s+/g, ' ').trim())
    .filter(Boolean);
}

const ENDS_SENTENCE = /[.!?…]['"’”)]*$/;

const isShouting = (text: string) => text.length > 3 && text === text.toUpperCase();

const wordCount = (text: string) => text.trim().split(/\s+/).length;

/** Headings have no full stop, which also tells them apart from the description. */
const isPartOfTheStory = (paragraph: string) =>
  ENDS_SENTENCE.test(paragraph) &&
  !QUOTE_OR_CREDIT.test(paragraph) &&
  !MARKETING.test(paragraph) &&
  !isShouting(paragraph);

/** Keeps the description and leaves out markup, review quotes and marketing lines. */
export function cleanBlurb(raw: string): string | null {
  const kept: string[] = [];
  for (const paragraph of toParagraphs(raw)) {
    if (END_OF_BLURB.test(paragraph) && kept.length > 0) break;
    if (isPartOfTheStory(paragraph)) kept.push(paragraph);
  }

  const sentences = kept.join(' ').match(/[^.!?…]+(?:[.!?…]+['"’”)]*|$)\s*/g) ?? [];
  let blurb = '';
  for (const sentence of sentences) {
    if (!ENDS_SENTENCE.test(sentence.trim())) continue;
    if (wordCount(blurb + sentence) > MAX_WORDS) break;
    blurb += sentence;
  }
  return blurb.trim() || null;
}

export interface Finding {
  line: number;
  problem: string;
}

const EMAIL = /[\w.+-]+@[\w-]+(?:\.[\w-]+)*\.[a-z]{2,}/gi;
const SAFE_EMAIL = /(^noreply@|@users\.noreply\.github\.com$|@example\.com$)/i;

const PATTERNS: [problem: string, pattern: RegExp][] = [
  ['a folder path that contains a user name', /(?:\/Users|\/home)\/(?!runner\b)[\w.-]+/],
  ['a link to a personal Goodreads page', /goodreads\.com\/(?:user|review|author\/show_my)/i],
  ['a link to a private Claude session', /claude\.ai\/(?:code|chat|share)\//i],
  ['an access key', /\b(?:gh[pousr]_\w{20,}|github_pat_\w{20,}|AIza[\w-]{30,}|sk-[\w-]{20,})/],
  ['a private key', /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
];

/** Matches a whole word or phrase in any case, including its possessive and inside slugs. */
function wordPattern(word: string): RegExp {
  const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(?<![\\p{L}\\p{N}])${escaped}(?:['’]?s)?(?![\\p{L}\\p{N}])`, 'iu');
}

/** Finds personal information in a text. `privateWords` are the names and details to guard. */
export function findPersonalInfo(text: string, privateWords: string[]): Finding[] {
  const words = privateWords.map((word) => ({ word, pattern: wordPattern(word) }));

  return text.split('\n').flatMap((content, index) => {
    const problems = [
      ...words.filter(({ pattern }) => pattern.test(content)).map(({ word }) => `“${word}”`),
      ...(content.match(EMAIL) ?? [])
        .filter((email) => !SAFE_EMAIL.test(email))
        .map((email) => `the email address ${email}`),
      ...PATTERNS.filter(([, pattern]) => pattern.test(content)).map(([problem]) => problem),
    ];
    return problems.map((problem) => ({ line: index + 1, problem }));
  });
}

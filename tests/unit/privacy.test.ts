import { describe, expect, it } from 'vitest';
import { findPersonalInfo } from '../../scripts/privacy/detect';

const problemsIn = (text: string, words: string[] = []) =>
  findPersonalInfo(text, words).map(({ problem }) => problem);

describe('findPersonalInfo', () => {
  it.each(['Alex', 'ALEX', 'alex-library', 'alex_books', 'Alex’s shelf', 'alexs-shelf'])(
    'finds a guarded name in “%s”',
    (text) => expect(problemsIn(text, ['Alex'])).toHaveLength(1),
  );

  it('ignores a guarded name inside a longer word', () => {
    expect(problemsIn('Alexander', ['Alex'])).toEqual([]);
  });

  it('reports the line', () => {
    expect(findPersonalInfo('fine\nAlex', ['Alex'])[0]?.line).toBe(2);
  });

  // Joined from pieces, so that the check does not report this file.
  it.each([
    ['someone', 'mail.org'].join('@'),
    ['', 'Users', 'someone', 'Code'].join('/'),
    ['https://www.goodreads.com', 'user', 'show', '1'].join('/'),
    `ghp_${'a'.repeat(36)}`,
  ])('finds personal patterns: %s', (text) => expect(problemsIn(text)).toHaveLength(1));

  it('accepts addresses that identify nobody', () => {
    expect(problemsIn('noreply@bookshelf.invalid 1+bot@users.noreply.github.com')).toEqual([]);
  });
});

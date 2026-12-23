import { describe, expect, it } from 'vitest';
import { cleanBlurb } from '../../scripts/books/blurb';
import { chooseColours } from '../../scripts/books/colours';
import { isSameBook, looksEnglish } from '../../scripts/books/matching';
import { contrast } from '../../src/domain/colour';

describe('isSameBook', () => {
  const wanted = { title: 'Yellowface', author: 'R.F. Kuang' };

  it.each([
    [wanted, { title: 'Yellowface', author: 'Rebecca F. Kuang' }],
    [wanted, { title: 'Yellowface: A Novel', author: 'R. F. Kuang' }],
    [
      { title: 'How to Win Friends & Influence People', author: 'Dale Carnegie' },
      { title: 'How To Win Friends and Influence People', author: 'Dale Carnegie' },
    ],
    [
      { title: 'Strangers: A Memoir of Marriage', author: 'Belle Burden' },
      { title: 'Strangers', author: 'Belle Burden' },
    ],
  ])('accepts another spelling (%#)', (book, found) => expect(isSameBook(book, found)).toBe(true));

  it.each([
    { title: 'Summary of Yellowface', author: 'R.F. Kuang' },
    { title: 'Yellowface (Study Guide)', author: 'R.F. Kuang' },
    { title: 'Yellowface', author: 'Quick Reads' },
    { title: 'Yellowface', author: 'David Kuang' },
    { title: 'Babel', author: 'R.F. Kuang' },
    { title: 'Yellowface Box Set', author: 'R.F. Kuang' },
  ])('rejects $title by $author', (found) => expect(isSameBook(wanted, found)).toBe(false));
});

describe('looksEnglish', () => {
  it('tells a translation by its description', () => {
    expect(
      looksEnglish('When a failed writer sees her rival die in an accident, she takes the book.'),
    ).toBe(true);
    expect(
      looksEnglish(
        'Als eine erfolglose Autorin sieht, wie ihre Rivalin stirbt, nimmt sie das Buch.',
      ),
    ).toBe(false);
  });
});

describe('cleanBlurb', () => {
  it('leaves out markup, quotes, headings and marketing', () => {
    const raw = `<b>THE NUMBER ONE BESTSELLER</b><br/><br/>‘Superb’ The Reviewer<br/>A novel of the sea
      <p>Ada &amp; Ben sail away. They find an island.</p><p>Winner of the Big Prize.</p>
      <p>About the author</p><p>She lives by the sea.</p>`;
    expect(cleanBlurb(raw)).toBe('Ada & Ben sail away. They find an island.');
  });

  it('stops at the end of a sentence below 120 words', () => {
    const blurb = cleanBlurb('One two three four five six seven eight nine ten. '.repeat(20));
    expect(blurb?.split(' ')).toHaveLength(120);
    expect(blurb?.endsWith('ten.')).toBe(true);
  });

  it('returns null when nothing is left', () => {
    expect(cleanBlurb('‘Wonderful’ Someone')).toBeNull();
  });
});

describe('chooseColours', () => {
  it('always gives readable lettering', () => {
    const colours = chooseColours([
      { colour: [120, 120, 120], weight: 90 },
      { colour: [135, 130, 125], weight: 10 },
    ]);
    expect(contrast(colours.background, colours.text)).toBeGreaterThanOrEqual(4.5);
  });
});

import { expect, test, type Page } from '@playwright/test';
import { book, openShelf, orderOf, press } from './shelf';

/** Turns a book, shares the shelf and returns the link, from the share sheet or the clipboard. */
async function shareWithTurnedBook(page: Page, id: string, hasTouch: boolean): Promise<string> {
  await press(page.getByRole('button', { name: 'Rearrange' }), hasTouch);
  await press(book(page, id), hasTouch);
  await expect(book(page, id)).toHaveAttribute('data-face-out');
  await press(page.getByRole('button', { name: 'Done' }), hasTouch);
  await press(page.getByRole('button', { name: 'Share' }), hasTouch);
  await expect.poll(() => page.evaluate(() => document.documentElement.dataset.link)).toBeTruthy();
  return page.evaluate(() => document.documentElement.dataset.link ?? '');
}

test.beforeEach(async ({ page, hasTouch }) => {
  await page.addInitScript((isPhone) => {
    const keep = (link: string) => {
      document.documentElement.dataset.link = link;
      return Promise.resolve();
    };
    if (isPhone) {
      Object.assign(navigator, { share: ({ url }: { url: string }) => keep(url) });
    } else {
      Object.defineProperty(navigator, 'clipboard', { value: { writeText: keep } });
    }
  }, hasTouch);
  await openShelf(page);
});

test('a link shows the arrangement and leaves the visitor’s own shelf alone', async ({
  page,
  hasTouch,
}) => {
  const link = await shareWithTurnedBook(page, 'gone-girl', hasTouch);
  expect(link.length).toBeLessThan(2000);
  expect(link).toMatch(/#shelf=1\.[\w.~]+$/);
  if (!hasTouch) await expect(page.getByText('The link to this shelf is copied.')).toBeVisible();

  // The visitor has a shelf of their own, with another book turned.
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await press(page.getByRole('button', { name: 'Rearrange' }), hasTouch);
  await press(book(page, 'never-lie'), hasTouch);
  await expect(book(page, 'never-lie')).toHaveAttribute('data-face-out');
  const own = await orderOf(page, 1);

  await page.goto('about:blank');
  await openShelf(page, link);
  await expect(book(page, 'gone-girl')).toHaveAttribute('data-face-out');
  await expect(book(page, 'never-lie')).not.toHaveAttribute('data-face-out');

  // Changes made here go into the address and not over the visitor's own shelf.
  await press(page.getByRole('button', { name: 'Rearrange' }), hasTouch);
  await press(book(page, 'happy-place'), hasTouch);
  await page.reload();
  await expect(book(page, 'happy-place')).toHaveAttribute('data-face-out');

  await press(page.getByRole('button', { name: 'Back to mine' }), hasTouch);
  await expect(book(page, 'gone-girl')).not.toHaveAttribute('data-face-out');
  expect(await orderOf(page, 1)).toEqual(own);
  expect(page.url()).not.toContain('#');
});

test('sharing works by keyboard', async ({ page }) => {
  await page.getByRole('button', { name: 'Share' }).focus();
  await page.keyboard.press('Enter');
  await expect
    .poll(() => page.evaluate(() => document.documentElement.dataset.link))
    .toContain('#shelf=1.');
});

test('a damaged link shows the usual shelf', async ({ page }) => {
  const usual = await orderOf(page, 1);
  await page.goto('about:blank');
  await openShelf(page, '/#shelf=1.%%%');
  expect(await orderOf(page, 1)).toEqual(usual);
});

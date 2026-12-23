import { expect, test } from '@playwright/test';
import { book, drag, openShelf, orderOf, press } from './shelf';

test.beforeEach(({ page }) => openShelf(page));

const status = '[data-announcer]';

test('dragging does nothing until arranging is on', async ({ page, hasTouch }) => {
  const before = await orderOf(page, 1);
  await drag(page, book(page, 'the-alchemist'), book(page, 'the-kite-runner'), hasTouch);
  expect(await orderOf(page, 1)).toEqual(before);
});

test('books move within and between shelves, stay after a reload and can be put back', async ({
  page,
  hasTouch,
}) => {
  const [first, second] = [await orderOf(page, 1), await orderOf(page, 2)];
  await press(page.getByRole('button', { name: 'Rearrange' }), hasTouch);

  const [a = '', b = '', c = ''] = first;
  await drag(page, book(page, a), book(page, c), hasTouch);
  await expect.poll(() => orderOf(page, 1)).toEqual([b, c, a, ...first.slice(3)]);

  const last = first.at(-1) ?? '';
  const target = second[1] ?? '';
  await drag(page, book(page, last), book(page, target), hasTouch);
  await expect.poll(() => orderOf(page, 2)).toEqual([second[0], last, ...second.slice(1)]);

  await page.reload();
  await expect(book(page, a)).toBeVisible();
  expect((await orderOf(page, 1)).slice(0, 3)).toEqual([b, c, a]);
  expect(await orderOf(page, 2)).toContain(last);

  await press(page.getByRole('button', { name: 'Rearrange' }), hasTouch);
  await press(page.getByRole('button', { name: 'Put everything back' }), hasTouch);
  expect(await orderOf(page, 1)).toEqual(first);
  expect(await orderOf(page, 2)).toEqual(second);
});

test('a book turns face-out and back', async ({ page, hasTouch }) => {
  await press(page.getByRole('button', { name: 'Rearrange' }), hasTouch);
  await press(book(page, 'gone-girl'), hasTouch);
  await expect(book(page, 'gone-girl')).toHaveAttribute('data-face-out');
  await expect(page.locator(status)).toHaveText('Gone Girl now stands face-out.');
  await press(book(page, 'gone-girl'), hasTouch);
  await expect(book(page, 'gone-girl')).not.toHaveAttribute('data-face-out');
});

test('works by keyboard and says where the book is', async ({ page }) => {
  const [first = [], second = []] = [await orderOf(page, 1), await orderOf(page, 2)];
  const id = first[0] ?? '';
  await page.getByRole('button', { name: 'Rearrange' }).focus();
  await page.keyboard.press('Enter');
  await book(page, id).focus();

  await page.keyboard.press('Space');
  await expect(page.locator(status)).toHaveText(/picked up from shelf 1, position 1 of/);
  await page.keyboard.press('ArrowRight');
  await expect(page.locator(status)).toHaveText(/shelf 1, position 2 of/);
  await page.keyboard.press('Escape');
  expect(await orderOf(page, 1)).toEqual(first);

  await page.keyboard.press('Space');
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Space');
  await expect(page.locator(status)).toHaveText(/put down on shelf 1, position 3 of/);
  expect(await orderOf(page, 1)).toEqual([first[1], first[2], id, ...first.slice(3)]);
  await expect(book(page, id)).toBeFocused();

  await page.keyboard.press('Space');
  for (let i = 0; i < 9 && !/shelf 2/.test(await page.locator(status).innerText()); i++) {
    await page.keyboard.press('ArrowDown');
    await page.waitForTimeout(50);
  }
  await page.keyboard.press('Space');
  expect(await orderOf(page, 2)).toHaveLength(second.length + 1);
  await expect(book(page, id)).toBeFocused();

  await page.keyboard.press('Enter');
  await expect(book(page, id)).toHaveAttribute('data-face-out');
});

test('a swipe scrolls the page while arranging', async ({ page, hasTouch }) => {
  test.skip(!hasTouch, 'Only a finger swipes');
  await page.getByRole('button', { name: 'Rearrange' }).tap();
  const before = await orderOf(page, 1);
  const client = await page.context().newCDPSession(page);
  await client.send('Input.synthesizeScrollGesture', {
    x: 90,
    y: 500,
    yDistance: -300,
    speed: 1500,
  });
  expect(await page.evaluate(() => scrollY)).toBeGreaterThan(100);
  expect(await orderOf(page, 1)).toEqual(before);
});

test('works when the browser blocks storage', async ({ page, hasTouch }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get: () => {
        throw new Error('blocked');
      },
    });
  });
  await openShelf(page);
  await press(page.getByRole('button', { name: 'Rearrange' }), hasTouch);
  await press(book(page, 'gone-girl'), hasTouch);
  await expect(book(page, 'gone-girl')).toHaveAttribute('data-face-out');
});

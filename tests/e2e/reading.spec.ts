import { expect, test } from '@playwright/test';
import { book, openShelf, press } from './shelf';

test.beforeEach(({ page }) => openShelf(page));

test('a book opens with its cover, rating and blurb, and nothing else', async ({
  page,
  hasTouch,
}) => {
  await press(book(page, 'normal-people'), hasTouch);
  const reading = page.getByRole('dialog', { name: 'Normal People' });
  await expect(reading.getByText('Sally Rooney', { exact: true })).toBeVisible();
  await expect(reading.getByRole('img', { name: 'Rated 5 out of 5 by J' })).toBeVisible();
  await expect(reading.getByText(/Connell and Marianne grew up/)).toBeVisible();
  await expect(reading.getByRole('complementary')).toHaveCount(0);
  const cover = reading.locator('img').first();
  await expect(cover).toHaveJSProperty('complete', true);
  expect(await cover.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(
    200,
  );
  await expect(reading).not.toContainText(/pages|isbn/i);
});

test('a book without a rating shows no stars', async ({ page, hasTouch }) => {
  await press(book(page, 'heart-the-lover'), hasTouch);
  const reading = page.getByRole('dialog', { name: 'Heart the Lover' });
  await expect(reading).toBeVisible();
  await expect(reading.getByRole('img')).toHaveCount(0);
});

test('Escape, the back button, a click outside and the button all put it back', async ({
  page,
  hasTouch,
}) => {
  const reading = page.getByRole('dialog');
  const ways = [
    () => page.keyboard.press('Escape'),
    () => page.goBack(),
    () => (hasTouch ? page.touchscreen.tap(8, 20) : page.mouse.click(12, 450)),
    () => press(page.getByRole('button', { name: 'Put it back' }), hasTouch),
  ];
  for (const putBack of ways) {
    await press(book(page, 'gone-girl'), hasTouch);
    await expect(reading.getByRole('heading')).toBeInViewport();
    await page.waitForTimeout(900);
    await putBack();
    await expect(reading).toHaveCount(0);
    await expect(book(page, 'gone-girl')).toBeVisible();
  }
});

test('works by keyboard and returns the focus to the book', async ({ page }) => {
  await book(page, 'gone-girl').focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('dialog', { name: 'Gone Girl' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(book(page, 'gone-girl')).toBeFocused();
});

test('works without motion', async ({ page, hasTouch }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await press(book(page, 'gone-girl'), hasTouch);
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
});

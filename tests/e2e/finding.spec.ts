import { expect, test } from '@playwright/test';
import { book, openShelf, press } from './shelf';

test.beforeEach(({ page }) => openShelf(page));

test('matching books step forward and the rest dim', async ({ page, hasTouch }) => {
  const field = page.getByRole('searchbox');
  await press(field, hasTouch);
  await page.keyboard.type('mcfadden');
  await expect(page.locator('[data-emphasis="found"]')).toHaveCount(4);
  await expect(page.locator('[data-emphasis="dimmed"]')).toHaveCount(38);
  await expect(page.getByText('4 books found')).toBeAttached();
  await page.keyboard.press('Escape');
  await expect(field).toHaveValue('');
  await expect(page.locator('[data-emphasis="none"]')).toHaveCount(42);
});

test('a match further down scrolls into view and can be opened', async ({ page, hasTouch }) => {
  await page.getByRole('searchbox').fill('housemaids secret');
  await expect(book(page, 'the-housemaids-secret')).toBeInViewport({ ratio: 0.9 });
  await press(book(page, 'the-housemaids-secret'), hasTouch);
  await expect(page.getByRole('dialog', { name: 'The Housemaid’s Secret' })).toBeVisible();
});

test('says so when nothing matches', async ({ page }) => {
  await page.getByRole('searchbox').fill('zzz');
  await expect(page.getByText('No book found')).toBeVisible();
});

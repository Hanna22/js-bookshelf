import { expect, test } from '@playwright/test';

test('visitors only ever contact this site', async ({ page, baseURL }) => {
  const outside: string[] = [];
  page.on('request', (request) => {
    const url = request.url();
    if (/^https?:/.test(url) && new URL(url).origin !== baseURL) outside.push(url);
  });
  await page.goto('/', { waitUntil: 'networkidle' });
  expect(outside).toEqual([]);
});

test('search engines are asked not to list the site', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
  await expect(page.locator('meta[name="referrer"]')).toHaveAttribute('content', 'no-referrer');
});

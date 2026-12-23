import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import library from '../../data/library.json' with { type: 'json' };
import { book, openShelf, press } from './shelf';

test.beforeEach(({ page }) => openShelf(page));

test('every book is on the shelf, and the page never scrolls sideways', async ({ page }) => {
  await expect(page.locator('[data-book]')).toHaveCount(library.length);
  const { width, visible } = await page.evaluate(() => ({
    width: document.documentElement.scrollWidth,
    visible: innerWidth,
  }));
  expect(width).toBeLessThanOrEqual(visible);
});

test('the page loads without errors', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  await page.reload({ waitUntil: 'networkidle' });
  expect(errors).toEqual([]);
});

test('the lettering fits on every spine', async ({ page }) => {
  await page.evaluate(() => document.fonts.ready);
  const cramped = await page.locator('[data-book]:not([data-face-out])').evaluateAll((books) =>
    books.flatMap((item) => {
      const spine = item.firstElementChild as HTMLElement;
      const parts = [...spine.children].filter(
        (part) => part.querySelector(':scope > [data-text]') !== null,
      ) as HTMLElement[];
      const overlaps = parts.some((part, i) => {
        const next = parts[i + 1];
        return next !== undefined && part.offsetTop + part.offsetHeight > next.offsetTop + 1;
      });
      const outside = parts.some(
        (part) =>
          part.offsetLeft < 0 ||
          part.offsetLeft + part.offsetWidth > spine.clientWidth + 1 ||
          part.scrollHeight > part.offsetHeight + 1,
      );
      const tooTall = spine.scrollHeight > spine.clientHeight + 1;
      return overlaps || outside || tooTall ? [(item as HTMLElement).dataset.book] : [];
    }),
  );
  expect(cramped).toEqual([]);
});

test('the lamp turns day into evening and is remembered', async ({ page, hasTouch }) => {
  const lamp = page.getByRole('button', { name: 'Lamp' });
  await expect(lamp).toHaveAttribute('aria-pressed', 'false');
  await press(lamp, hasTouch);
  await expect(lamp).toHaveAttribute('aria-pressed', 'true');
  await page.reload();
  await expect(lamp).toHaveAttribute('aria-pressed', 'true');
  await lamp.focus();
  await page.keyboard.press('Space');
  await expect(lamp).toHaveAttribute('aria-pressed', 'false');
});

test('nothing on the page shifts while it loads', async ({ page }) => {
  await page.addInitScript(() => {
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        const total = Number(document.documentElement.dataset.shift ?? 0);
        document.documentElement.dataset.shift = String(
          total + (entry as PerformanceEntry & { value: number }).value,
        );
      }
    }).observe({ type: 'layout-shift', buffered: true });
  });
  await page.reload({ waitUntil: 'networkidle' });
  const shift = await page.evaluate(() => Number(document.documentElement.dataset.shift ?? 0));
  expect(shift).toBeLessThan(0.02);
});

test.describe('accessibility', () => {
  const states: Record<string, (page: Page) => Promise<void>> = {
    'by day': async () => undefined,
    'by evening': (page) => page.getByRole('button', { name: 'Lamp' }).click(),
    'with a book open': async (page) => {
      await book(page, 'normal-people').click();
      await expect(page.getByRole('dialog')).toBeVisible();
    },
    'while arranging': (page) => page.getByRole('button', { name: 'Rearrange' }).click(),
    'while searching': (page) => page.getByRole('searchbox').fill('rooney'),
  };

  for (const [name, enter] of Object.entries(states)) {
    test(`has no serious issues ${name}`, async ({ page }) => {
      await enter(page);
      await page.waitForTimeout(1200);
      const { violations } = await new AxeBuilder({ page }).analyze();
      const serious = violations.filter(
        ({ impact }) => impact === 'serious' || impact === 'critical',
      );
      expect(serious.map(({ id, nodes }) => `${id}: ${nodes[0]?.html}`)).toEqual([]);
    });
  }
});

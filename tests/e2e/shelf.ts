import { expect, type Locator, type Page } from '@playwright/test';

export const book = (page: Page, id: string) => page.locator(`[data-book="${id}"]`);

export const shelfOf = (page: Page, number: number) =>
  page.getByRole('list', { name: `Shelf ${number}`, exact: true });

/** The ids on a shelf from left to right, with “!” after a face-out book. */
export const orderOf = (page: Page, number: number) =>
  shelfOf(page, number)
    .locator('[data-book]')
    .evaluateAll((books) =>
      books.map((item) => {
        const { book: id = '', faceOut } = (item as HTMLElement).dataset;
        return faceOut ? `${id}!` : id;
      }),
    );

export async function openShelf(page: Page, address = '/') {
  await page.goto(address);
  await expect(page.locator('[data-book]').first()).toBeVisible();
}

export const press = (target: Locator, hasTouch: boolean) =>
  hasTouch ? target.tap() : target.click();

async function centreOf(target: Locator) {
  await target.scrollIntoViewIfNeeded();
  const box = await target.boundingBox();
  if (!box) throw new Error('The book is not on the page');
  return { x: box.x + box.width / 2, y: box.y + box.height / 2, width: box.width };
}

/** Drags with a finger on the phone project and with the mouse on the desktop one. */
export async function drag(page: Page, source: Locator, target: Locator, hasTouch: boolean) {
  await source.scrollIntoViewIfNeeded();
  const to = await centreOf(target);
  const from = await centreOf(source);
  const end = { x: to.x - to.width * 0.3, y: to.y };
  const steps = Array.from({ length: 12 }, (_, i) => ({
    x: from.x + ((end.x - from.x) * (i + 1)) / 12,
    y: from.y + ((end.y - from.y) * (i + 1)) / 12,
  }));

  if (hasTouch) {
    const client = await page.context().newCDPSession(page);
    const touch = (type: 'touchStart' | 'touchMove' | 'touchEnd', points: object[]) =>
      client.send('Input.dispatchTouchEvent', { type, touchPoints: points as [] });
    await touch('touchStart', [from]);
    await page.waitForTimeout(260);
    for (const point of steps) {
      await touch('touchMove', [point]);
      await page.waitForTimeout(16);
    }
    await touch('touchEnd', []);
  } else {
    await page.mouse.move(from.x, from.y);
    await page.mouse.down();
    for (const point of steps) await page.mouse.move(point.x, point.y);
    await page.waitForTimeout(50);
    await page.mouse.up();
  }
}

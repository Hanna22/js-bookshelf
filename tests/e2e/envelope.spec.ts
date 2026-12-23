import { expect, test } from '@playwright/test';
import { book, drag, openShelf, orderOf, press } from './shelf';

test('the envelope opens, closes in every way, and stays behind the mug', async ({
  page,
  hasTouch,
}) => {
  await openShelf(page);
  const envelope = page.getByRole('button', { name: 'Envelope', exact: true });
  const opened = page.getByRole('dialog', { name: 'Envelope' });
  const message = opened.getByRole('paragraph');

  await expect(page.getByText('Love you')).toHaveCount(0);
  const ways = [
    () => page.keyboard.press('Escape'),
    () => page.goBack(),
    () => (hasTouch ? page.touchscreen.tap(8, 20) : page.mouse.click(12, 450)),
  ];
  for (const putBack of ways) {
    await press(envelope, hasTouch);
    await expect(message).toBeFocused();
    await expect(message).toBeInViewport({ ratio: 1 });
    expect(await opened.textContent()).toBe('Love you - H');
    await putBack();
    await expect(opened).toHaveCount(0);
  }

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await envelope.focus();
  await page.keyboard.press('Enter');
  await expect(message).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(opened).toHaveCount(0);
  await expect(envelope).toBeFocused();

  const booksItTouches = () =>
    envelope.evaluate((button) => {
      const paper = button.firstElementChild?.getBoundingClientRect();
      return [...document.querySelectorAll<HTMLElement>('[data-book]')]
        .filter((item) => {
          const { left, right, top, bottom } = item.getBoundingClientRect();
          return (
            paper &&
            left < paper.right - 1 &&
            right > paper.left + 1 &&
            top < paper.bottom &&
            bottom > paper.top
          );
        })
        .map((item) => item.dataset.book);
    });
  const fromMug = () =>
    envelope.evaluate((button) => {
      const mug = button.parentElement?.getBoundingClientRect();
      return Math.round(button.getBoundingClientRect().left - (mug?.left ?? 0));
    });
  expect(await booksItTouches()).toEqual([]);
  const beside = await fromMug();

  await page.getByRole('button', { name: 'Rearrange' }).click();
  const before = await orderOf(page, 3);
  const moved = before[6] ?? '';
  await drag(page, book(page, moved), envelope, hasTouch);
  await expect.poll(async () => (await orderOf(page, 3)).indexOf(moved)).toBeGreaterThan(6);
  expect(await booksItTouches()).toEqual([]);
  expect(await fromMug()).toBe(beside);
});

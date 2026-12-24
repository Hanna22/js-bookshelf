import { expect, test } from '@playwright/test';
import { openShelf, press } from './shelf';

test('the cat watches, answers every stroke and turns grumpy again', async ({ page, hasTouch }) => {
  await openShelf(page);
  const cat = page.getByRole('button', { name: 'Cat', exact: true });
  await expect(cat).toHaveAttribute('data-mood', 'grumpy');

  await cat.scrollIntoViewIfNeeded();
  const lookingAt = () => cat.evaluate((element) => element.style.getPropertyValue('--look-x'));
  await page.mouse.move(2, 300);
  await expect.poll(async () => Number(await lookingAt())).toBeLessThan(-0.4);

  for (const mood of ['glaring', 'hissing', 'swatting']) {
    await press(cat, hasTouch);
    await expect(cat).toHaveAttribute('data-mood', mood);
  }
  await cat.focus();
  await page.keyboard.press('Enter');
  await expect(cat).toHaveAttribute('data-mood', 'purring');
  await expect(page.getByText('The cat purrs')).toBeAttached();
  await expect(cat).toHaveAttribute('data-mood', 'grumpy');
});

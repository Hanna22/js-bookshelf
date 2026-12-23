/** Takes the picture that chat apps show with a link: npm run preview:image */
import { chromium } from '@playwright/test';
import sharp from 'sharp';
import { preview } from 'vite';

const server = await preview({ preview: { port: 4174, strictPort: true } });
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.goto('http://localhost:4174', { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await sharp(await page.screenshot())
    .jpeg({ quality: 86 })
    .toFile('public/preview.jpg');
} finally {
  await browser.close();
  await server.close();
}

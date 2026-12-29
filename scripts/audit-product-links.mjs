import assert from 'node:assert/strict';
import { launchBrowser } from './lib/browser.mjs';
import { BASE_URL, ensureServer } from './lib/server.mjs';

const stop = await ensureServer();
const browser = await launchBrowser();

try {
  for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }, { width: 320, height: 568 }]) {
    const page = await browser.newPage({ viewport, reducedMotion: 'reduce', hasTouch: viewport.width < 768 });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    const response = await page.goto(BASE_URL, { waitUntil: 'load' });
    assert.equal(response.status(), 200);
    const showcase = page.locator('#work .product-feature-wrap');
    assert.equal(await showcase.count(), 1, 'Shopify products stay under Recent work');
    await showcase.scrollIntoViewIfNeeded();
    const gallery = showcase.getByRole('link', { name: 'Explore Shoppable Gallery Pro' });
    const calculator = showcase.getByRole('link', { name: 'View the calculator' });
    const store = showcase.getByRole('link', { name: 'Browse Joffrey’s Commerce Studio' });
    assert.equal(await calculator.count(), 1, 'profit calculator link must be visible in the agency showcase');
    assert.equal(await gallery.getAttribute('href'), 'https://payhip.com/b/tz3SP');
    assert.equal(await calculator.getAttribute('href'), 'https://payhip.com/b/hvuEY');
    assert.equal(await store.getAttribute('href'), 'https://payhip.com/ShoppableGalleryPro');
    for (const link of [gallery, calculator, store]) {
      assert.ok(await link.isVisible(), 'each product link is visible');
      const box = await link.boundingBox();
      assert.ok(box && box.x >= -1 && box.x + box.width <= viewport.width + 1, 'each product link fits the viewport');
      assert.ok(box.height >= 43.5, 'each product link has a 44px tap target');
    }
    const copy = await showcase.innerText();
    assert.match(copy, /Shopify Profit & Break-even Calculator/);
    assert.match(copy, /US\$7 one-time/);
    assert.match(copy, /not financial advice/);
    assert.match(copy, /US\$9 one-time/);
    assert.ok(await page.getByText('Paid trial ticket', { exact: true }).isVisible());
    assert.match(await page.locator('.offer').first().innerText(), /US\$99/);
    assert.ok(await page.getByRole('link', { name: 'Ask about a paid trial ticket' }).isVisible());
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), true);
    assert.deepEqual(errors, []);
    console.log(`PASS ${viewport.width}×${viewport.height}: links, prices, disclaimer, trial offer and viewport fit`);
    await page.close();
  }
} finally {
  await browser.close();
  await stop();
}

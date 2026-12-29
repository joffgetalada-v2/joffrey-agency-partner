import assert from 'node:assert/strict';
import { launchBrowser } from './lib/browser.mjs';
import { BASE_URL, ensureServer } from './lib/server.mjs';

const stop = await ensureServer();
const browser = await launchBrowser();
try {
  for (const width of [390, 1440]) {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    await page.goto(BASE_URL, { waitUntil: 'load' });
    const section = page.locator('#website-care');
    assert.equal(await section.count(), 1);
    const text = await section.innerText();
    for (const phrase of ['From US$99/month', 'Up to 2 hours', 'From US$199/month', 'Up to 4 hours', 'written approval', 'Unused time does not roll over', 'No automatic billing']) {
      assert.ok(text.includes(phrase), phrase);
    }
    assert.equal(await section.locator('a[href^="mailto:"]').count(), 2);
    assert.equal(await page.locator('#work-together .offer').count(), 5);
    assert.ok(await page.locator('a[href="https://payhip.com/b/tz3SP"]').count());
    assert.ok(await section.evaluate((node) => node.scrollWidth <= node.clientWidth + 1));
    await page.emulateMedia({ media: 'print' });
    assert.equal(await section.isVisible(), false);
    await page.close();
  }
  console.log('Website care: prices, scope, links, responsive width and unchanged agency print layout passed.');
} finally {
  await browser.close();
  await stop();
}

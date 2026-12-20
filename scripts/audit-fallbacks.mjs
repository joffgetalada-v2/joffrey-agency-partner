// Fallbacks audit: the static SVG globe shows whenever the WebGL one shouldn't
// run (WebGL off, reduced motion, Save-Data, low-end device), the page works
// without JavaScript, and it stays usable on a slow network.
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { launchBrowser } from './lib/browser.mjs';
import { BASE_URL, ensureServer } from './lib/server.mjs';

const problems = [];
const results = [];
const VIEWPORT = { width: 1440, height: 900 };

async function globeState(page) {
  return page.evaluate(() => {
    const figure = document.querySelector('.globe');
    const staticLayer = document.querySelector('.globe-static');
    const svg = staticLayer?.querySelector('svg');
    const r = svg?.getBoundingClientRect();
    return {
      mode: figure?.getAttribute('data-globe-mode'),
      canvas: Boolean(document.querySelector('.globe-stage canvas')),
      staticVisible: Boolean(svg && r.width > 100 && Number(getComputedStyle(staticLayer).opacity) > 0.9),
    };
  });
}

async function staticCase(browser, name, { launchArgs, contextOptions = {}, initScript } = {}) {
  const ownBrowser = launchArgs ? await launchBrowser({ args: launchArgs }) : null;
  const context = await (ownBrowser ?? browser).newContext({ viewport: VIEWPORT, ...contextOptions });
  if (initScript) await context.addInitScript(initScript);
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(BASE_URL, { waitUntil: 'load' });
  // Longer than the idle window in which the WebGL globe would load.
  await page.waitForTimeout(5000);
  const state = await globeState(page);
  const webgl = await page.evaluate(() => {
    const c = document.createElement('canvas');
    return Boolean(c.getContext('webgl2') || c.getContext('webgl'));
  });
  const ok = state.mode === 'static' && !state.canvas && state.staticVisible && !errors.length;
  results.push({ case: name, ...state, webglAvailable: webgl, errors, ok });
  if (!ok) problems.push(`${name}: expected the static globe, got ${JSON.stringify(state)}${errors.length ? ` errors: ${errors.join('; ')}` : ''}`);
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}: mode=${state.mode} canvas=${state.canvas} static=${state.staticVisible} (WebGL ${webgl ? 'available' : 'off'})`);
  await context.close();
  if (ownBrowser) await ownBrowser.close();
}

async function webglCase(browser) {
  // Control: with WebGL on and a capable device, the WebGL globe takes over.
  const context = await browser.newContext({ viewport: VIEWPORT });
  const page = await context.newPage();
  await page.goto(BASE_URL, { waitUntil: 'load' });
  await page.waitForFunction(() => document.querySelector('.globe')?.getAttribute('data-globe-mode') === 'webgl', null, { timeout: 10_000 }).catch(() => {});
  const state = await globeState(page);
  results.push({ case: 'WebGL available (control)', ...state });
  console.log(`info WebGL available (control): mode=${state.mode} canvas=${state.canvas}`);
  await context.close();
}

async function noJsCase(browser) {
  const context = await browser.newContext({ viewport: VIEWPORT, javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto(BASE_URL, { waitUntil: 'load' });
  const state = await page.evaluate(() => {
    const hidden = [...document.querySelectorAll('[data-reveal]')].filter((el) => Number(getComputedStyle(el).opacity) < 1).length;
    const h1 = document.querySelector('h1').getBoundingClientRect();
    const stage = document.querySelector('.story-stage');
    return {
      hiddenReveals: hidden,
      h1Visible: h1.top >= 0 && h1.bottom <= innerHeight,
      staticGlobe: Boolean(document.querySelector('.globe-static svg')),
      storyPlain: !stage || getComputedStyle(stage).display === 'none',
      stats: [...document.querySelectorAll('.stat-value')].map((s) => s.textContent.trim()),
      faqItems: document.querySelectorAll('.faq-item').length,
    };
  });
  // Native <details> still opens without JavaScript.
  await page.locator('.faq-item summary').first().click();
  const faqOpens = await page.locator('.faq-item').first().evaluate((d) => d.open);
  const ok = state.hiddenReveals === 0 && state.h1Visible && state.staticGlobe && state.storyPlain && faqOpens && !state.stats.some((s) => s.startsWith('0'));
  results.push({ case: 'JavaScript off', ...state, faqOpens, ok });
  if (!ok) problems.push(`JavaScript off: ${JSON.stringify({ ...state, faqOpens })}`);
  console.log(`${ok ? 'ok  ' : 'FAIL'} JavaScript off: content visible, static globe, plain story list, FAQ opens, stats ${state.stats.join(' ')}`);
  await context.close();
}

async function slowNetworkCase(browser) {
  // A "slow 3G"-style profile: 400 ms round trips, 400 kbit/s down, plus a 4× slower CPU.
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  const page = await context.newPage();
  const cdp = await context.newCDPSession(page);
  await cdp.send('Network.enable');
  await cdp.send('Network.emulateNetworkConditions', {
    offline: false,
    latency: 400,
    downloadThroughput: (400 * 1024) / 8,
    uploadThroughput: (400 * 1024) / 8,
  });
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  const started = Date.now();
  await page.goto(BASE_URL, { waitUntil: 'commit' });
  await page.waitForFunction(() => {
    const h1 = document.querySelector('h1');
    return h1 && h1.getBoundingClientRect().height > 0 && getComputedStyle(h1).visibility === 'visible';
  }, null, { timeout: 30_000 });
  const headlineAt = Date.now() - started;
  await page.waitForLoadState('load', { timeout: 60_000 });
  const loadAt = Date.now() - started;
  const metrics = await page.evaluate(() => {
    const fcp = performance.getEntriesByName('first-contentful-paint')[0]?.startTime;
    return new Promise((resolve) => {
      new PerformanceObserver((list) => {
        const entries = list.getEntries();
        const last = entries[entries.length - 1];
        resolve({ fcp, lcp: last?.startTime, lcpElement: last?.element?.tagName });
      }).observe({ type: 'largest-contentful-paint', buffered: true });
      setTimeout(() => resolve({ fcp, lcp: null }), 3000);
    });
  });
  const usable = await page.evaluate(() => ({
    cta: document.querySelector('.hero a[href^="mailto:"]')?.getAttribute('href'),
    overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
    sections: document.querySelectorAll('main > section').length,
  }));
  const ok = headlineAt < 8000 && Boolean(usable.cta) && !usable.overflow && usable.sections >= 8;
  results.push({ case: 'slow network', headlineAt, loadAt, ...metrics, ...usable, ok });
  if (!ok) problems.push(`slow network: headline after ${headlineAt} ms, ${JSON.stringify(usable)}`);
  console.log(`${ok ? 'ok  ' : 'FAIL'} slow network: headline on screen after ${headlineAt} ms, FCP ${Math.round(metrics.fcp)} ms, LCP ${Math.round(metrics.lcp)} ms (${metrics.lcpElement}), load ${loadAt} ms`);
  await context.close();
}

const stop = await ensureServer();
const browser = await launchBrowser();
try {
  await webglCase(browser);
  await staticCase(browser, 'WebGL disabled', { launchArgs: ['--disable-webgl', '--disable-webgl2', '--disable-3d-apis'] });
  await staticCase(browser, 'reduced motion', { contextOptions: { reducedMotion: 'reduce' } });
  await staticCase(browser, 'Save-Data on', {
    initScript: () => Object.defineProperty(navigator, 'connection', { get: () => ({ saveData: true, effectiveType: '4g' }) }),
  });
  await staticCase(browser, 'low-end device (4 cores)', {
    initScript: () => Object.defineProperty(navigator, 'hardwareConcurrency', { get: () => 4 }),
  });
  await staticCase(browser, 'low-end device (2 GB)', {
    initScript: () => Object.defineProperty(navigator, 'deviceMemory', { get: () => 2 }),
  });
  await noJsCase(browser);
  await slowNetworkCase(browser);
} finally {
  await browser.close();
  await stop();
}

await mkdir('audit', { recursive: true });
await writeFile(join('audit', 'fallbacks.json'), JSON.stringify({ results, problems }, null, 2));
for (const p of problems) console.log(`FAIL ${p}`);
console.log(`\nFallbacks: ${problems.length ? `${problems.length} problem(s)` : 'pass'}.`);
process.exitCode = problems.length ? 1 : 0;

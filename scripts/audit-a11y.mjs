// Accessibility audit:
//  1. axe-core on desktop, mobile and reduced motion, before and after opening
//     every FAQ item, tile example and city (zero serious or critical issues).
//  2. Keyboard: tab order, visible focus, skip link, city list, accordion and
//     tile toggles all work from the keyboard.
//  3. Contrast of the brand colour pairs, including the dark hero, against
//     WCAG AA (axe can't measure text over the hero's gradients).
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import AxeBuilder from '@axe-core/playwright';
import { launchBrowser } from './lib/browser.mjs';
import { BASE_URL, ensureServer } from './lib/server.mjs';

const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'];
const problems = [];
const report = { axe: [], keyboard: {}, contrast: [] };

async function revealAll(page) {
  await page.evaluate(async () => {
    const step = Math.round(innerHeight * 0.6);
    for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
      window.scrollTo({ top: y, behavior: 'instant' });
      await new Promise((resolve) => setTimeout(resolve, 60));
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
  });
  await page.waitForTimeout(800);
}

async function runAxe(page, label) {
  const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  const entry = {
    label,
    violations: results.violations.map((v) => ({
      id: v.id,
      impact: v.impact,
      help: v.help,
      nodes: v.nodes.slice(0, 5).map((n) => n.target.join(' ')),
    })),
    incomplete: results.incomplete.map((v) => ({ id: v.id, nodes: v.nodes.length })),
    passes: results.passes.length,
  };
  report.axe.push(entry);
  for (const v of entry.violations) {
    const line = `${label}: [${v.impact}] ${v.id} - ${v.help} (${v.nodes.join(', ')})`;
    if (v.impact === 'serious' || v.impact === 'critical') problems.push(line);
    else console.log(`     note ${line}`);
  }
  console.log(`axe ${label}: ${entry.violations.length} violations, ${entry.passes} rules passed`);
}

async function axePass(browser, label, contextOptions) {
  const context = await browser.newContext(contextOptions);
  const page = await context.newPage();
  await page.goto(BASE_URL, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await revealAll(page);
  await runAxe(page, `${label} (default state)`);

  // Open everything a visitor can open, then check again.
  for (const summary of await page.locator('.faq-item summary').all()) await summary.click();
  for (const toggle of await page.locator('.tile-toggle').all()) {
    if (await toggle.isVisible()) await toggle.click();
  }
  const city = page.locator('.city-btn').first();
  if (await city.isVisible()) await city.click();
  await page.waitForTimeout(500);
  await runAxe(page, `${label} (FAQ, examples and a city open)`);
  await context.close();
}

async function keyboardPass(browser) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  await page.goto(BASE_URL, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);

  const positiveTabindex = await page.locator('[tabindex]:not([tabindex="0"]):not([tabindex="-1"])').count();
  if (positiveTabindex) problems.push(`keyboard: ${positiveTabindex} elements use a positive tabindex`);

  // Walk the whole page with Tab and record what gets focus.
  const stops = [];
  for (let i = 0; i < 160; i += 1) {
    await page.keyboard.press('Tab');
    const info = await page.evaluate(async () => {
      // Focus scrolls the element into view (smoothly); wait for it to settle.
      let last = -1;
      for (let n = 0; n < 30 && scrollY !== last; n += 1) {
        last = scrollY;
        await new Promise((resolve) => setTimeout(resolve, 60));
      }
      const el = document.activeElement;
      if (!el || el === document.body) return null;
      // Next.js's dev overlay isn't part of the page (and isn't in production).
      if (el.tagName.toLowerCase() === 'nextjs-portal') return { skip: true };
      const prev = window.__lastFocus;
      window.__lastFocus = el;
      const backwards = Boolean(prev && prev !== el && prev.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_PRECEDING);
      const wrapped = Boolean(window.__firstFocus && window.__firstFocus === el);
      window.__firstFocus = window.__firstFocus || el;
      const s = getComputedStyle(el);
      const r = el.getBoundingClientRect();
      return {
        tag: el.tagName.toLowerCase(),
        text: (el.getAttribute('aria-label') || el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 50),
        cls: typeof el.className === 'string' ? el.className : '',
        inHidden: Boolean(el.closest('[aria-hidden="true"]')),
        focusRing: (s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0) || s.boxShadow !== 'none',
        onScreen: r.bottom > 0 && r.top < innerHeight && r.width > 0 && r.height > 0,
        backwards,
        wrapped,
      };
    });
    if (!info) break;
    if (info.skip) continue;
    if (info.wrapped) break;
    stops.push(info);
  }
  report.keyboard.stops = stops.map((s) => `${s.tag}${s.cls ? `.${s.cls.split(' ')[0]}` : ''} "${s.text}"`);

  if (!stops.length || !/skip to content/i.test(stops[0].text)) problems.push('keyboard: the first Tab stop is not the skip link');
  for (const s of stops) {
    if (s.inHidden) problems.push(`keyboard: focus lands inside aria-hidden content (${s.tag} "${s.text}")`);
    if (!s.focusRing) problems.push(`keyboard: no visible focus indicator on ${s.tag} "${s.text}"`);
    if (!s.onScreen) problems.push(`keyboard: focused element is off screen (${s.tag} "${s.text}")`);
  }
  for (const s of stops) {
    if (s.backwards) problems.push(`keyboard: tab order jumps backwards at "${s.text}"`);
  }
  const count = (cls) => stops.filter((s) => s.cls.split(' ').includes(cls)).length;
  const expected = {
    'city-btn': await page.locator('.city-btn').count(),
    'tile-toggle': await page.locator('.tile-toggle').count(),
  };
  for (const [cls, n] of Object.entries(expected)) {
    if (count(cls) !== n) problems.push(`keyboard: reached ${count(cls)} of ${n} .${cls} elements`);
  }
  const summaries = stops.filter((s) => s.tag === 'summary').length;
  const faqCount = await page.locator('.faq-item summary').count();
  if (summaries !== faqCount) problems.push(`keyboard: reached ${summaries} of ${faqCount} FAQ questions`);
  report.keyboard.summary = { stops: stops.length, cities: count('city-btn'), tileToggles: count('tile-toggle'), faq: summaries };

  // Skip link moves focus to the main content.
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await page.locator('body').focus();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  const afterSkip = await page.evaluate(() => document.activeElement?.id);
  if (afterSkip !== 'main') problems.push(`keyboard: skip link moved focus to "${afterSkip}" instead of #main`);

  // City list: Enter and Space select a city and announce it.
  const city = page.locator('.city-btn').nth(1);
  const before = await page.locator('.globe-status').textContent();
  await city.focus();
  await page.keyboard.press('Enter');
  await page.waitForTimeout(200);
  const pressed = await city.getAttribute('aria-pressed');
  const after = await page.locator('.globe-status').textContent();
  if (pressed !== 'true') problems.push('keyboard: Enter on a city button did not select it');
  if (after === before) problems.push('keyboard: selecting a city did not update the live status text');
  await page.keyboard.press('Space');
  await page.waitForTimeout(200);
  if ((await city.getAttribute('aria-pressed')) !== 'false') problems.push('keyboard: Space on the selected city did not unselect it');

  // Accordion: Enter opens and closes, Space opens.
  const summary = page.locator('.faq-item summary').first();
  const item = page.locator('.faq-item').first();
  await summary.focus();
  await page.keyboard.press('Enter');
  if (!(await item.evaluate((d) => d.open))) problems.push('keyboard: Enter did not open the first FAQ item');
  await page.keyboard.press('Enter');
  if (await item.evaluate((d) => d.open)) problems.push('keyboard: Enter did not close the first FAQ item');
  await page.keyboard.press('Space');
  if (!(await item.evaluate((d) => d.open))) problems.push('keyboard: Space did not open the first FAQ item');

  // Tile example toggle.
  const toggle = page.locator('.tile-toggle').first();
  await toggle.focus();
  await page.keyboard.press('Enter');
  if ((await toggle.getAttribute('aria-expanded')) !== 'true') problems.push('keyboard: Enter did not open a tile example');
  await page.keyboard.press('Enter');
  if ((await toggle.getAttribute('aria-expanded')) !== 'false') problems.push('keyboard: Enter did not close a tile example');

  console.log(`keyboard: ${stops.length} tab stops, ${count('city-btn')} cities, ${summaries} FAQ questions`);
  await context.close();
}

// --- Brand contrast pairs ---------------------------------------------------
function luminance(hex) {
  const [r, g, b] = hex.match(/\w\w/g).map((h) => parseInt(h, 16) / 255);
  const lin = (c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}
function contrast(a, b) {
  const [l1, l2] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
}
function mix(base, over, alpha) {
  const p = (hex) => hex.match(/\w\w/g).map((h) => parseInt(h, 16));
  const [a, b] = [p(base), p(over)];
  return `#${a.map((v, i) => Math.round(v * (1 - alpha) + b[i] * alpha).toString(16).padStart(2, '0')).join('')}`;
}

function contrastPass() {
  const night = '#151513';
  // Brightest point of the hero's two radial glows over the night background.
  const heroGlow = mix(mix(night, '#d6b46f', 0.09), '#f4f0e7', 0.05);
  const pairs = [
    ['ink on page', '#151513', '#f6f3ec', 4.5],
    ['ink on card', '#151513', '#fbf9f4', 4.5],
    ['ink on AI band', '#151513', '#fbf9f4', 4.5],
    ['muted on page', '#5d5d58', '#f6f3ec', 4.5],
    ['muted on card', '#5d5d58', '#fbf9f4', 4.5],
    ['muted on AI band', '#5d5d58', '#fbf9f4', 4.5],
    ['gold on page', '#8a6a2f', '#f6f3ec', 4.5],
    ['gold on card', '#8a6a2f', '#fbf9f4', 4.5],
    ['gold on AI band', '#8a6a2f', '#fbf9f4', 4.5],
    ['paper on night', '#f4f0e7', night, 4.5],
    ['paper on hero glow', '#f4f0e7', heroGlow, 4.5],
    ['paper-muted on night', '#b9b4a8', night, 4.5],
    ['paper-muted on hero glow', '#b9b4a8', heroGlow, 4.5],
    ['gold-light on night', '#d6b46f', night, 4.5],
    ['gold-light on hero glow', '#d6b46f', heroGlow, 4.5],
    ['ink on gold-light button', '#151513', '#d6b46f', 4.5],
    ['paper on ink button', '#f4f0e7', '#151513', 4.5],
  ];
  for (const [name, fg, bg, min] of pairs) {
    const ratio = contrast(fg, bg);
    report.contrast.push({ name, fg, bg, ratio: Number(ratio.toFixed(2)), min });
    if (ratio < min) problems.push(`contrast: ${name} is ${ratio.toFixed(2)}:1, needs ${min}:1`);
  }
  console.log(`contrast: ${pairs.length} brand pairs checked (lowest ${Math.min(...report.contrast.map((c) => c.ratio))}:1)`);
}

const stop = await ensureServer();
const browser = await launchBrowser();
try {
  await axePass(browser, 'desktop', { viewport: { width: 1440, height: 900 } });
  await axePass(browser, 'mobile', { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  await axePass(browser, 'reduced motion', { viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' });
  await keyboardPass(browser);
  contrastPass();
} finally {
  await browser.close();
  await stop();
}

await mkdir('audit', { recursive: true });
await writeFile(join('audit', 'a11y.json'), JSON.stringify({ ...report, problems }, null, 2));
for (const p of problems) console.log(`FAIL ${p}`);
console.log(`\nAccessibility: ${problems.length ? `${problems.length} problem(s)` : 'pass'}.`);
process.exitCode = problems.length ? 1 : 0;

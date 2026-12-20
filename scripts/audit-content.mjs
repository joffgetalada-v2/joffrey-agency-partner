// Content audit: no leftover markers ([JOFFREY, TODO, lorem, placeholder) in the
// shipped source or on the page, modest availability wording only, no invented
// prices, and the testimonials section hidden while content/testimonials.json is empty.
import { readdir, readFile, mkdir, writeFile } from 'node:fs/promises';
import { join, extname } from 'node:path';
import { launchBrowser } from './lib/browser.mjs';
import { BASE_URL, ensureServer } from './lib/server.mjs';

const MARKERS = [/\[JOFFREY/i, /\bTODO\b/, /lorem/i, /placeholder/i];
const OVERPROMISE = [/guarantee/i, /online now/i, /\b24\/7\b/, /always available/i];
const SHIPPED = ['app', 'components', 'config', 'content', 'lib'];
const TEXT = new Set(['.ts', '.tsx', '.css', '.json', '.md', '.svg', '.txt', '.mjs']);

const problems = [];
const findings = [];

async function walk(dir) {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await walk(path)));
    else if (TEXT.has(extname(entry.name))) out.push(path);
  }
  return out;
}

// 1. Shipped source files.
for (const dir of SHIPPED) {
  for (const file of await walk(dir)) {
    const lines = (await readFile(file, 'utf8')).split('\n');
    lines.forEach((line, i) => {
      for (const marker of MARKERS) {
        if (marker.test(line)) findings.push(`${file}:${i + 1} ${marker} ${line.trim().slice(0, 80)}`);
      }
    });
  }
}
if (findings.length) problems.push(...findings.map((f) => `source: ${f}`));

// 2. The page itself: HTML, visible text and printed text.
const stop = await ensureServer();
const browser = await launchBrowser();
const pageFacts = {};
try {
  const html = await (await fetch(BASE_URL)).text();
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(BASE_URL, { waitUntil: 'load' });
  const screenText = await page.evaluate(() => document.body.innerText);
  // Includes closed FAQ answers, which innerText leaves out.
  const allText = await page.evaluate(() => document.body.textContent);
  await page.emulateMedia({ media: 'print' });
  const printText = await page.evaluate(() => document.body.innerText);
  await page.emulateMedia({ media: 'screen' });

  for (const [label, text] of [['HTML', html], ['page text', allText], ['printed text', printText]]) {
    for (const marker of MARKERS) {
      const match = text.match(marker);
      if (match) problems.push(`${label} contains ${marker}: "…${text.slice(Math.max(0, match.index - 40), match.index + 40)}…"`);
    }
    for (const phrase of OVERPROMISE) {
      if (phrase.test(text)) problems.push(`${label} over-promises (${phrase})`);
    }
  }

  // Availability wording stays modest.
  pageFacts.usually = (allText.match(/\busually\b/gi) || []).length;
  pageFacts.often = (allText.match(/\boften\b/gi) || []).length;

  // Prices: empty in content/offers.ts means "Ask for a quote" on every card.
  const offerSource = await readFile('content/offers.ts', 'utf8');
  const emptyPrices = (offerSource.match(/price:\s*''/g) || []).length;
  const quotes = await page.locator('.offer-price').allTextContents();
  pageFacts.offerPrices = quotes;
  if (emptyPrices && quotes.filter((q) => q === 'Ask for a quote').length !== emptyPrices) {
    problems.push(`expected ${emptyPrices} "Ask for a quote" labels, found ${quotes.join(' | ')}`);
  }
  if (/[£$€]\s?\d/.test(screenText) && emptyPrices === quotes.length) problems.push('a price appears on the page while content/offers.ts has none');

  // Testimonials: hidden while the JSON is empty.
  const testimonials = JSON.parse(await readFile('content/testimonials.json', 'utf8'));
  const shown = await page.locator('#testimonials, .quotes').count();
  pageFacts.testimonials = { entries: testimonials.length, sectionShown: shown > 0 };
  if (!testimonials.length && shown) problems.push('the testimonials section shows with no testimonials');
} finally {
  await browser.close();
  await stop();
}

await mkdir('audit', { recursive: true });
await writeFile(join('audit', 'content.json'), JSON.stringify({ pageFacts, problems }, null, 2));
console.log(`source files scanned in ${SHIPPED.join(', ')}; "usually" ×${pageFacts.usually}, "often" ×${pageFacts.often}`);
console.log(`offer prices: ${pageFacts.offerPrices?.join(' | ')}; testimonials: ${JSON.stringify(pageFacts.testimonials)}`);
for (const p of problems) console.log(`FAIL ${p}`);
console.log(`\nContent: ${problems.length ? `${problems.length} problem(s)` : 'pass'}.`);
process.exitCode = problems.length ? 1 : 0;

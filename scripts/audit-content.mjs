// Content audit: no leftover markers ([JOFFREY, TODO, lorem, placeholder) in the
// shipped source or on the page, modest availability wording only, prices
// exactly as content/offers.ts sets them ("From {price}" on each card, or no
// price line while a price is empty), the FAQ's answer about price matching
// content/faq.ts and naming every card's price, and the testimonials section
// hidden while content/testimonials.json is empty.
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

  // Prices: each card shows exactly what content/offers.ts sets, in order:
  // "From {price}" when filled, no price line at all when empty (the card's
  // button does the asking).
  const offerSource = await readFile('content/offers.ts', 'utf8');
  const allPrices = [...offerSource.matchAll(/price:\s*'([^']*)'/g)].map((m) => m[1].trim());
  const filled = allPrices.filter(Boolean);
  const cards = page.locator('.offer');
  const cardCount = await cards.count();
  if (cardCount !== allPrices.length) {
    problems.push(`content/offers.ts has ${allPrices.length} offers but the page shows ${cardCount} cards`);
  }
  const shownPrices = [];
  for (let i = 0; i < cardCount; i++) {
    const line = cards.nth(i).locator('.offer-price');
    const text = (await line.count()) ? (await line.textContent()).replace(/\s+/g, ' ').trim() : '';
    shownPrices.push(text);
    const want = allPrices[i] ? `From ${allPrices[i].replace(/^from\s+/i, '')}` : '';
    if (text !== want) {
      problems.push(`offer card ${i + 1} shows "${text || '(no price line)'}", expected "${want || '(no price line)'}"`);
    }
  }
  pageFacts.offerPrices = { inSource: allPrices, onPage: shownPrices };
  const offerText = (await cards.allInnerTexts()).join('\n');
  if (/ask for a quote/i.test(offerText)) problems.push('an offer card still says "Ask for a quote"');
  if (filled.length && /prices on request/i.test(printText)) {
    problems.push('the one-pager still says "Prices on request" while prices are filled in');
  }
  if (/[£$€]\s?\d/.test(screenText) && !filled.length) problems.push('a price appears on the page while content/offers.ts has none');

  // The FAQ's answer to "What do you charge?" is the one in content/faq.ts, no
  // longer says prices aren't listed, and names every price on the cards.
  const faqSource = await readFile('content/faq.ts', 'utf8');
  const ratesBlock = faqSource.match(/id:\s*'rates'[\s\S]*?answer:\s*\[([\s\S]*?)\]/);
  const ratesAnswer = ratesBlock
    ? [...ratesBlock[1].matchAll(/'((?:[^'\\]|\\.)*)'/g)].map((m) => m[1].trim()).join(' ')
    : '';
  const pageAnswer = await page.evaluate(() => {
    const item = [...document.querySelectorAll('.faq-item')].find((d) =>
      /what do you charge/i.test(d.querySelector('summary')?.textContent || ''),
    );
    return item ? [...item.querySelectorAll('.faq-body p')].map((p) => p.textContent.trim()).join(' ') : '';
  });
  pageFacts.priceAnswer = pageAnswer;
  if (!pageAnswer) problems.push('no FAQ answer to "What do you charge?" on the page');
  else if (!ratesAnswer) problems.push('could not read the "rates" answer in content/faq.ts');
  else if (pageAnswer !== ratesAnswer) problems.push('the FAQ price answer on the page differs from content/faq.ts');
  if (/aren.t listed|ask for a quote/i.test(pageAnswer)) problems.push('the FAQ price answer still says prices aren’t listed');
  for (const price of filled) {
    const amount = price.match(/[A-Z]{0,3}[£$€]\s?\d[\d,.]*/)?.[0];
    if (amount && !pageAnswer.includes(amount)) {
      problems.push(`the FAQ price answer doesn't mention ${amount} (a card price in content/offers.ts)`);
    }
  }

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
console.log(`offer prices: ${pageFacts.offerPrices?.onPage?.filter(Boolean).join(' | ') || 'none shown'} (${pageFacts.offerPrices?.inSource?.filter(Boolean).length ?? 0} filled in content/offers.ts); testimonials: ${JSON.stringify(pageFacts.testimonials)}`);
console.log(`FAQ "What do you charge?": ${pageFacts.priceAnswer ? `"${pageFacts.priceAnswer.slice(0, 90)}…"` : 'not found'}`);
for (const p of problems) console.log(`FAIL ${p}`);
console.log(`\nContent: ${problems.length ? `${problems.length} problem(s)` : 'pass'}.`);
process.exitCode = problems.length ? 1 : 0;

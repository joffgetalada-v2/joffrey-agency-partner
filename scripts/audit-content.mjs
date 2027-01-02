// Content audit: no leftover markers ([JOFFREY, TODO, lorem, placeholder) in the
// shipped source or on the page, modest availability wording only, offer cards
// exactly as content/offers.ts sets them ("From {price}" on each card, or no
// price line while a price is empty; what isn't included; the email subject),
// the FAQ's answers about price and script tags matching content/faq.ts, with
// every card's price named, the notice under the header switching text on its
// date wherever the visitor is, and the testimonials section hidden while
// content/testimonials.json is empty.
import { readdir, readFile, mkdir, writeFile } from 'node:fs/promises';
import { join, extname } from 'node:path';
import { scriptTagNotice } from '../content/notice.ts';
import { offers } from '../content/offers.ts';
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

  // Offer cards: each shows exactly what content/offers.ts sets, in order. The
  // price line is "From {price}" and then the second price level, if there is
  // one; with an empty price there is no line at all (the card's button does the
  // asking). The button starts an email with the right subject.
  const filled = offers.filter((offer) => offer.price.trim());
  const cards = page.locator('.offer');
  const cardCount = await cards.count();
  if (cardCount !== offers.length) {
    problems.push(`content/offers.ts has ${offers.length} offers but the page shows ${cardCount} cards`);
  }
  const shownPrices = [];
  for (let i = 0; i < Math.min(cardCount, offers.length); i++) {
    const offer = offers[i];
    const card = cards.nth(i);
    const line = card.locator('.offer-price');
    const text = (await line.count()) ? (await line.textContent()).replace(/\s+/g, ' ').trim() : '';
    shownPrices.push(text);
    const price = offer.price.trim().replace(/^from\s+/i, '');
    const want = price ? [`From ${price}`, offer.priceNote].filter(Boolean).join(' ') : '';
    if (text !== want) {
      problems.push(`offer card ${i + 1} shows "${text || '(no price line)'}", expected "${want || '(no price line)'}"`);
    }
    const cardText = (await card.textContent()).replace(/\s+/g, ' ');
    for (const part of [offer.name, offer.summary, ...offer.includes, offer.excludes && `Not included: ${offer.excludes}`]) {
      if (part && !cardText.includes(part)) problems.push(`offer card ${i + 1} (${offer.name}) lacks "${part}"`);
    }
    const subject = new URL(await card.locator('a.btn').getAttribute('href')).searchParams.get('subject');
    if (subject !== (offer.subject ?? offer.name)) {
      problems.push(`the button on offer card ${i + 1} starts an email with the subject "${subject}", expected "${offer.subject ?? offer.name}"`);
    }
  }
  pageFacts.offerPrices = { inSource: filled.length, onPage: shownPrices };
  const offerText = (await cards.allInnerTexts()).join('\n');
  if (/ask for a quote/i.test(offerText)) problems.push('an offer card still says "Ask for a quote"');
  if (filled.length && /prices on request/i.test(printText)) {
    problems.push('the one-pager still says "Prices on request" while prices are filled in');
  }
  if (/[£$€]\s?\d/.test(screenText) && !filled.length) problems.push('a price appears on the page while content/offers.ts has none');

  // The FAQ's answers about price and script tags are the ones in
  // content/faq.ts. The price answer no longer says prices aren't listed, and
  // names every price on the cards.
  const faqSource = await readFile('content/faq.ts', 'utf8');
  const pageFaqs = await page.locator('.faq-item').evaluateAll((items) =>
    items.map((item) => ({
      question: item.querySelector('summary').textContent.trim(),
      answer: [...item.querySelectorAll('.faq-body p')].map((p) => p.textContent.trim()).join(' '),
    })),
  );
  const answerTo = (id) => {
    const block = faqSource.match(new RegExp(`id:\\s*'${id}',\\s*question:\\s*'([^']*)',\\s*answer:\\s*\\[([\\s\\S]*?)\\]`));
    if (!block) {
      problems.push(`could not read the "${id}" answer in content/faq.ts`);
      return '';
    }
    const want = [...block[2].matchAll(/'((?:[^'\\]|\\.)*)'/g)].map((m) => m[1].trim()).join(' ');
    const got = pageFaqs.find((faq) => faq.question === block[1])?.answer ?? '';
    if (!got) problems.push(`no FAQ answer to "${block[1]}" on the page`);
    else if (got !== want) problems.push(`the FAQ answer to "${block[1]}" on the page differs from content/faq.ts`);
    return got;
  };
  const pageAnswer = answerTo('rates');
  pageFacts.priceAnswer = pageAnswer;
  pageFacts.scriptTagAnswer = answerTo('script-tags');
  if (/aren.t listed|ask for a quote/i.test(pageAnswer)) problems.push('the FAQ price answer still says prices aren’t listed');
  for (const offer of filled) {
    for (const amount of `${offer.price} ${offer.priceNote ?? ''}`.match(/[A-Z]{0,3}[£$€]\s?\d[\d,.]*/g) ?? []) {
      if (!pageAnswer.includes(amount)) problems.push(`the FAQ price answer doesn't mention ${amount} (a card price in content/offers.ts)`);
    }
  }

  // The notice under the header: the right text on the visitor's own date, from
  // the last second before the change to midnight, in time zones from New
  // Zealand to the US west coast. It keeps one height in every frame while the
  // page loads, so it never pushes the page, and it stays off the one-pager.
  const { changesOn, before, after, offerId } = scriptTagNotice;
  const zones = { 'Pacific/Auckland': '+13:00', 'Asia/Manila': '+08:00', 'Europe/London': '+00:00', 'America/Los_Angeles': '-08:00' };
  const visits = Object.entries(zones).flatMap(([timezoneId, offset]) => {
    const midnight = Date.parse(`${changesOn}T00:00:00${offset}`);
    return [{ timezoneId, now: midnight - 1000, want: before }, { timezoneId, now: midnight, want: after }];
  });
  visits.push({ javaScriptEnabled: false, want: before });
  await Promise.all(
    visits.map(async ({ now, want, ...options }) => {
      const label = now ? `${options.timezoneId}, ${new Date(now).toISOString()}` : 'without JavaScript';
      const context = await browser.newContext({ viewport: { width: 390, height: 844 }, ...options });
      const visit = await context.newPage();
      const errors = [];
      visit.on('pageerror', (error) => errors.push(error.message));
      visit.on('console', (message) => message.type() === 'error' && errors.push(message.text()));
      if (now) {
        await visit.clock.setFixedTime(now);
        await visit.addInitScript(() => {
          window.__noticeHeights = new Set();
          const look = () => {
            const notice = document.querySelector('.notice');
            if (notice) window.__noticeHeights.add(Math.round(notice.getBoundingClientRect().height));
            requestAnimationFrame(look);
          };
          requestAnimationFrame(look);
        });
      }
      await visit.goto(BASE_URL, { waitUntil: 'load' });
      const text = (await visit.locator('.notice').innerText()).trim();
      if (text !== want) problems.push(`notice (${label}) says "${text}", expected "${want}"`);
      if (now) {
        await visit.evaluate(() => document.fonts.ready);
        await visit.waitForTimeout(300);
        const heights = await visit.evaluate(() => [...window.__noticeHeights]);
        if (heights.length !== 1) problems.push(`notice (${label}) changed height while loading: ${heights.join(' > ')} px`);
      }
      if (errors.length) problems.push(`notice (${label}): console error: ${errors[0]}`);
      await context.close();
    }),
  );
  pageFacts.noticeVisits = visits.length;
  const noticeLink = await page.locator('.notice a').getAttribute('href');
  if (noticeLink !== `#${offerId}` || !(await page.locator(`.offer#${offerId}`).count())) {
    problems.push(`the notice links to ${noticeLink}, which isn't the ${offerId} card`);
  }
  if (printText.includes(before) || printText.includes(after)) problems.push('the notice is on the one-pager, where its date can go stale');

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
console.log(`offer prices: ${pageFacts.offerPrices?.onPage?.filter(Boolean).join(' | ') || 'none shown'} (${pageFacts.offerPrices?.inSource ?? 0} filled in content/offers.ts); testimonials: ${JSON.stringify(pageFacts.testimonials)}`);
console.log(`FAQ "What do you charge?": ${pageFacts.priceAnswer ? `"${pageFacts.priceAnswer.slice(0, 90)}…"` : 'not found'}`);
console.log(`notice: ${pageFacts.noticeVisits ?? 0} visits around ${scriptTagNotice.changesOn} checked`);
for (const p of problems) console.log(`FAIL ${p}`);
console.log(`\nContent: ${problems.length ? `${problems.length} problem(s)` : 'pass'}.`);
process.exitCode = problems.length ? 1 : 0;

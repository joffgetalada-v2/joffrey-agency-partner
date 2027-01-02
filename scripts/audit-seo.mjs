// SEO audit: title, description, canonical, sharing tags, icons, manifest,
// headings and landmarks, sitemap, robots, OG images, JSON-LD (its packages are
// the ones in content/offers.ts), security headers, the custom 404, and no
// third-party scripts.
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { offers } from '../content/offers.ts';
import { launchBrowser } from './lib/browser.mjs';
import { BASE_URL, ensureServer } from './lib/server.mjs';

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://joffrey-agency-partner.vercel.app').replace(/\/$/, '');
const TITLE = 'White-label Shopify developer for agencies | Joffrey Getalada';
const DESCRIPTION =
  'Senior Shopify Plus developer for agencies in the UK, Australia, NZ and US. White-label theme builds, fixes, migrations, speed and tracking. 100+ stores.';
const KEYWORDS = [
  'white-label Shopify developer',
  'Shopify developer for agencies',
  'Shopify Plus developer',
  'outsourced Shopify development',
  'overflow Shopify developer',
  'Shopify theme development',
  'Shopify migration',
  'Shopify speed optimisation',
  'Core Web Vitals',
  'GA4',
  'Meta Pixel',
  'UK',
  'Australia',
  'New Zealand',
  'US',
];

const problems = [];
const facts = {};
const expect = (ok, message) => {
  if (!ok) problems.push(message);
};

async function get(path) {
  const response = await fetch(new URL(path, BASE_URL), { redirect: 'manual' });
  return { status: response.status, headers: response.headers, body: Buffer.from(await response.arrayBuffer()) };
}

function pngSize(buffer) {
  if (buffer.subarray(1, 4).toString() !== 'PNG') return null;
  return { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20) };
}

const stop = await ensureServer();
const browser = await launchBrowser();
try {
  // --- Response headers --------------------------------------------------------
  const home = await get('/');
  expect(home.status === 200, `/ answered ${home.status}`);
  const headers = {
    'x-content-type-options': 'nosniff',
    'referrer-policy': /strict-origin|no-referrer/,
    'permissions-policy': /camera=\(\)/,
    'x-frame-options': /DENY|SAMEORIGIN/,
  };
  for (const [name, rule] of Object.entries(headers)) {
    const value = home.headers.get(name) || '';
    expect(typeof rule === 'string' ? value === rule : rule.test(value), `header ${name} is "${value}"`);
  }
  expect(!home.headers.get('x-powered-by'), 'x-powered-by header is exposed');

  // --- The rendered page -------------------------------------------------------------
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(BASE_URL, { waitUntil: 'load' });
  const dom = await page.evaluate(() => {
    const meta = (key) =>
      document.querySelector(`meta[name="${key}"]`)?.getAttribute('content') ??
      document.querySelector(`meta[property="${key}"]`)?.getAttribute('content') ??
      null;
    const headings = [...document.querySelectorAll('h1, h2, h3, h4, h5, h6')]
      .filter((h) => !h.closest('[hidden]'))
      .map((h) => ({ level: Number(h.tagName[1]), text: h.textContent.trim().replace(/\s+/g, ' ') }));
    return {
      lang: document.documentElement.lang,
      title: document.title,
      description: meta('description'),
      canonical: document.querySelector('link[rel="canonical"]')?.href,
      robots: meta('robots'),
      themeColor: meta('theme-color'),
      og: Object.fromEntries(
        ['og:title', 'og:description', 'og:url', 'og:type', 'og:site_name', 'og:image', 'og:image:width', 'og:image:height', 'og:image:alt'].map((k) => [k, meta(k)]),
      ),
      twitter: Object.fromEntries(['twitter:card', 'twitter:title', 'twitter:description', 'twitter:image'].map((k) => [k, meta(k)])),
      icons: [...document.querySelectorAll('link[rel~="icon"], link[rel="apple-touch-icon"], link[rel="manifest"]')].map((l) => ({
        rel: l.rel,
        href: l.getAttribute('href'),
      })),
      headings,
      landmarks: {
        header: document.querySelectorAll('header').length,
        nav: document.querySelectorAll('nav').length,
        main: document.querySelectorAll('main').length,
        footer: document.querySelectorAll('footer').length,
      },
      jsonLd: [...document.querySelectorAll('script[type="application/ld+json"]')].map((s) => s.textContent),
      scripts: [...document.querySelectorAll('script[src]')].map((s) => s.src),
      vagueLinks: [...document.querySelectorAll('a')]
        .map((a) => (a.getAttribute('aria-label') || a.textContent).trim().toLowerCase())
        .filter((t) => ['click here', 'here', 'read more', 'more', 'link'].includes(t)),
      text: document.body.innerText,
      intro: document.querySelector('.hero-sub')?.textContent ?? '',
      faq: [...document.querySelectorAll('.faq-item')].map((d) => d.textContent).join(' '),
      imgAlts: [...document.querySelectorAll('img')].map((i) => i.getAttribute('alt')),
    };
  });
  facts.page = { title: dom.title, titleLength: dom.title.length, descriptionLength: dom.description?.length, canonical: dom.canonical };

  expect(dom.lang === 'en', `<html lang> is "${dom.lang}"`);
  expect(dom.title === TITLE, `title is "${dom.title}"`);
  expect(dom.title.length <= 65, `title is ${dom.title.length} characters`);
  expect(dom.description === DESCRIPTION, `description is "${dom.description}"`);
  expect(dom.description && dom.description.length >= 70 && dom.description.length < 160, `description is ${dom.description?.length} characters`);
  expect(dom.canonical === `${SITE_URL}/`, `canonical is "${dom.canonical}"`);
  expect(!dom.robots || !/noindex/.test(dom.robots), `robots meta is "${dom.robots}"`);
  expect(Boolean(dom.themeColor), 'no theme-color');
  for (const [key, value] of Object.entries(dom.og)) expect(Boolean(value), `missing ${key}`);
  for (const [key, value] of Object.entries(dom.twitter)) expect(Boolean(value), `missing ${key}`);
  expect(dom.twitter['twitter:card'] === 'summary_large_image', 'twitter:card is not summary_large_image');
  expect(dom.og['og:image:width'] === '1200' && dom.og['og:image:height'] === '630', 'OG image is not declared as 1200×630');
  expect(/^https:\/\//.test(dom.og['og:image'] || ''), `og:image is not absolute: ${dom.og['og:image']}`);

  // Headings: one h1, no skipped levels.
  const h1s = dom.headings.filter((h) => h.level === 1);
  expect(h1s.length === 1, `${h1s.length} h1 elements`);
  dom.headings.forEach((h, i) => {
    if (i && h.level > dom.headings[i - 1].level + 1) problems.push(`heading level jumps from h${dom.headings[i - 1].level} to h${h.level} at "${h.text}"`);
  });
  facts.headings = dom.headings.map((h) => `${'  '.repeat(h.level - 1)}h${h.level} ${h.text}`);
  for (const [name, n] of Object.entries(dom.landmarks)) expect(n >= 1, `no <${name}> landmark`);
  expect(dom.landmarks.main === 1, `${dom.landmarks.main} <main> elements`);
  expect(dom.vagueLinks.length === 0, `vague link text: ${dom.vagueLinks.join(', ')}`);

  // Keyword phrases: where each appears (informational, plus a floor).
  const lower = (s) => s.toLowerCase();
  const headingText = lower(dom.headings.map((h) => h.text).join(' '));
  facts.keywords = KEYWORDS.map((k) => ({
    phrase: k,
    headings: headingText.includes(lower(k)),
    intro: lower(dom.intro).includes(lower(k)),
    faq: lower(dom.faq).includes(lower(k)),
    page: lower(dom.text).includes(lower(k)),
  }));
  for (const k of facts.keywords) expect(k.page, `keyword phrase missing from the page: "${k.phrase}"`);
  expect(dom.imgAlts.every((alt) => alt !== null), 'an <img> has no alt attribute');

  // No third-party scripts unless GTM is configured.
  const origin = new URL(BASE_URL).origin;
  const foreign = dom.scripts.filter((src) => !src.startsWith(origin));
  if (!process.env.NEXT_PUBLIC_GTM_ID) expect(foreign.length === 0, `third-party scripts: ${foreign.join(', ')}`);

  // JSON-LD.
  let graph = [];
  for (const raw of dom.jsonLd) {
    try {
      const data = JSON.parse(raw);
      graph = graph.concat(data['@graph'] ?? [data]);
    } catch (error) {
      problems.push(`JSON-LD does not parse: ${error.message}`);
    }
  }
  const byType = (type) => graph.find((node) => [].concat(node['@type']).includes(type));
  const person = byType('Person');
  const service = byType('ProfessionalService');
  const website = byType('WebSite');
  expect(Boolean(person && service && website), 'JSON-LD needs Person, ProfessionalService and WebSite');
  if (service) {
    const areas = JSON.stringify(service.areaServed);
    for (const country of ['United Kingdom', 'Australia', 'New Zealand', 'United States']) expect(areas.includes(country), `areaServed lacks ${country}`);
    const knows = JSON.stringify(service.knowsAbout ?? person?.knowsAbout ?? []);
    for (const topic of ['Shopify', 'Shopify Plus', 'Liquid', 'theme development', 'migrations', 'Core Web Vitals', 'GA4', 'Google Tag Manager']) {
      expect(knows.toLowerCase().includes(topic.toLowerCase()), `knowsAbout lacks ${topic}`);
    }
    const listed = (service.hasOfferCatalog?.itemListElement ?? []).map((offer) => `${offer.itemOffered?.name}: ${offer.itemOffered?.description}`);
    const packages = offers.map((offer) => `${offer.name}: ${offer.summary}`);
    expect(JSON.stringify(listed) === JSON.stringify(packages), `hasOfferCatalog doesn't match content/offers.ts: ${listed.join(' | ')}`);
  }
  const sameAs = JSON.stringify([person?.sameAs, service?.sameAs]);
  for (const host of ['linkedin.com', 'github.com', 'upwork.com', 'portfolio-lyart-tau-55.vercel.app']) expect(sameAs.includes(host), `sameAs lacks ${host}`);
  facts.jsonLdTypes = graph.map((node) => node['@type']);

  // --- Files the page points at ------------------------------------------------------
  const sitemap = await get('/sitemap.xml');
  expect(sitemap.status === 200 && sitemap.body.toString().includes(`<loc>${SITE_URL}/</loc>`), `/sitemap.xml answered ${sitemap.status} or lacks the home URL`);
  const robots = await get('/robots.txt');
  const robotsText = robots.body.toString();
  expect(robots.status === 200 && /Allow: \//.test(robotsText) && robotsText.includes(`Sitemap: ${SITE_URL}/sitemap.xml`), `/robots.txt answered ${robots.status} or is incomplete`);
  for (const path of ['/opengraph-image', '/twitter-image']) {
    const image = await get(path);
    const size = pngSize(image.body);
    expect(image.status === 200 && size?.width === 1200 && size?.height === 630, `${path} answered ${image.status} (${JSON.stringify(size)})`);
  }
  for (const icon of dom.icons) {
    const res = await get(icon.href);
    expect(res.status === 200, `${icon.rel} ${icon.href} answered ${res.status}`);
  }
  expect(dom.icons.some((i) => i.rel === 'apple-touch-icon'), 'no apple-touch-icon');
  expect(dom.icons.some((i) => i.rel === 'manifest'), 'no manifest link');
  const manifest = await get('/manifest.webmanifest');
  try {
    const data = JSON.parse(manifest.body.toString());
    for (const icon of data.icons ?? []) {
      const res = await get(icon.src);
      const size = pngSize(res.body);
      expect(res.status === 200 && `${size?.width}x${size?.height}` === icon.sizes, `manifest icon ${icon.src} (${icon.sizes}) answered ${res.status} at ${JSON.stringify(size)}`);
    }
    expect(Boolean(data.theme_color && data.background_color && data.name), 'manifest lacks name or colours');
  } catch (error) {
    problems.push(`manifest does not parse: ${error.message}`);
  }

  // --- Custom 404 -----------------------------------------------------------------------------
  const missing = await get('/this-page-does-not-exist');
  expect(missing.status === 404, `missing page answered ${missing.status}`);
  const missingPage = await browser.newPage();
  await missingPage.goto(new URL('/this-page-does-not-exist', BASE_URL).href);
  const notFound = await missingPage.evaluate(() => ({
    h1: document.querySelector('h1')?.textContent,
    robots: document.querySelector('meta[name="robots"]')?.getAttribute('content'),
  }));
  expect(/doesn.t exist/i.test(notFound.h1 || ''), `404 page heading is "${notFound.h1}"`);
  expect(/noindex/.test(notFound.robots || ''), '404 page is indexable');
} finally {
  await browser.close();
  await stop();
}

await mkdir('audit', { recursive: true });
await writeFile(join('audit', 'seo.json'), JSON.stringify({ facts, problems }, null, 2));
console.log(`title ${facts.page?.titleLength} chars, description ${facts.page?.descriptionLength} chars, canonical ${facts.page?.canonical}`);
console.log(`JSON-LD: ${JSON.stringify(facts.jsonLdTypes)}`);
console.log(facts.headings?.join('\n'));
for (const p of problems) console.log(`FAIL ${p}`);
console.log(`\nSEO: ${problems.length ? `${problems.length} problem(s)` : 'pass'}.`);
process.exitCode = problems.length ? 1 : 0;

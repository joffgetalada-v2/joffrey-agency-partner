// Links audit: every in-page anchor has a target, the CV and agency PDF load as
// PDFs, the external profiles answer, and every mailto goes to the right address.
//
// LinkedIn and Upwork turn away automated requests (LinkedIn answers 999,
// Upwork a Cloudflare challenge). The audit doesn't try to get around that: it
// records the answer and counts it as reachable, and REVIEW-NOTES asks for one
// manual click on each.
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { launchBrowser } from './lib/browser.mjs';
import { BASE_URL, ensureServer } from './lib/server.mjs';

const EMAIL = 'joffgetalada@gmail.com';
// The site's own address (it isn't live until it's deployed): checked on the local server.
const SITE_ORIGIN = new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://joffrey-agency-partner.vercel.app').origin;
const PDFS = ['/Joffrey-Getalada-CV.pdf', '/Joffrey-Getalada-Agency-Partner.pdf'];
// Sites that turn scripts away. Their answer only shows that the site is there,
// not that the page is: open these links by hand now and then. Payhip, for one,
// gives the same 403 for a product that doesn't exist.
const cloudflareWall = (status, headers) => status === 403 && /challenge|cloudflare/i.test(`${headers.get('cf-mitigated')} ${headers.get('server')}`);
const BOT_WALLS = {
  'www.linkedin.com': (status) => status === 999,
  'www.upwork.com': cloudflareWall,
  'payhip.com': cloudflareWall,
};

const problems = [];
const results = [];

async function check(url, init = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 20_000);
  try {
    const response = await fetch(url, {
      redirect: 'follow',
      signal: controller.signal,
      headers: { 'User-Agent': 'joffrey-agency-partner-link-check/1.0', Accept: 'text/html,application/pdf,*/*' },
      ...init,
    });
    const body = Buffer.from(await response.arrayBuffer());
    return { status: response.status, headers: response.headers, body, finalUrl: response.url };
  } catch (error) {
    return { status: 0, error: error.name === 'AbortError' ? 'timeout' : error.message };
  } finally {
    clearTimeout(timer);
  }
}

const stop = await ensureServer();
const browser = await launchBrowser();
let links = [];
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(BASE_URL, { waitUntil: 'load' });
  links = await page.evaluate(() =>
    [...document.querySelectorAll('a[href]')].map((a) => ({
      href: a.getAttribute('href'),
      resolved: a.href,
      text: (a.getAttribute('aria-label') || a.textContent || '').trim().replace(/\s+/g, ' '),
    })),
  );
  const ids = new Set(await page.evaluate(() => [...document.querySelectorAll('[id]')].map((el) => el.id)));

  // 1. In-page anchors ("#x" and "/#x").
  for (const link of links) {
    const match = link.href.match(/^\/?#(.+)$/);
    if (!match) continue;
    const ok = ids.has(decodeURIComponent(match[1]));
    results.push({ type: 'anchor', href: link.href, ok });
    if (!ok) problems.push(`anchor ${link.href} ("${link.text}") has no target`);
  }

  // 2. Same-origin pages and files, plus the PDFs whether linked or not.
  const local = new Set(PDFS);
  for (const link of links) {
    if (link.href.startsWith('/') && !link.href.startsWith('/#')) local.add(link.href);
  }
  for (const path of local) {
    const res = await check(new URL(path, BASE_URL).href);
    const isPdf = path.endsWith('.pdf');
    const ok =
      res.status === 200 &&
      (!isPdf || (String(res.headers.get('content-type')).includes('application/pdf') && res.body.subarray(0, 5).toString() === '%PDF-'));
    results.push({ type: 'local', href: path, status: res.status, bytes: res.body?.length, ok });
    if (!ok) problems.push(`${path} answered ${res.status}${isPdf ? ' or is not a PDF' : ''}`);
  }

  // 3. External links (each URL once).
  const external = [...new Set(links.filter((l) => /^https?:\/\//.test(l.href)).map((l) => l.href))];
  for (const url of external) {
    if (new URL(url).origin === SITE_ORIGIN) {
      const local = new URL(new URL(url).pathname + new URL(url).search, BASE_URL).href;
      const res = await check(local);
      const ok = res.status === 200;
      results.push({ type: 'external', href: url, status: res.status, note: 'this site; checked on the local server', ok });
      if (!ok) problems.push(`${url} (this site) answered ${res.status} locally`);
      continue;
    }
    const res = await check(url);
    const host = new URL(url).host;
    const wall = BOT_WALLS[host]?.(res.status, res.headers ?? new Headers());
    const ok = (res.status >= 200 && res.status < 400) || Boolean(wall);
    results.push({ type: 'external', href: url, status: res.status, final: res.finalUrl, note: wall ? 'answered, blocks automated requests' : undefined, ok });
    if (!ok) problems.push(`${url} answered ${res.status || res.error}`);
  }

  // 4. mailto links go to the right address.
  for (const link of links.filter((l) => l.href.startsWith('mailto:'))) {
    const address = decodeURIComponent(link.href.slice(7).split('?')[0]);
    const ok = address === EMAIL;
    results.push({ type: 'mailto', href: link.href, ok });
    if (!ok) problems.push(`mailto link "${link.text}" goes to ${address}`);
  }
} finally {
  await browser.close();
  await stop();
}

await mkdir('audit', { recursive: true });
await writeFile(join('audit', 'links.json'), JSON.stringify({ results, problems }, null, 2));
for (const r of results.filter((x) => x.type !== 'anchor' && x.type !== 'mailto')) {
  console.log(`${r.ok ? 'ok  ' : 'FAIL'} ${String(r.status).padEnd(4)} ${r.href}${r.note ? ` (${r.note})` : ''}`);
}
const count = (type) => results.filter((r) => r.type === type).length;
console.log(`anchors ${count('anchor')}, local ${count('local')}, external ${count('external')}, mailto ${count('mailto')}`);
for (const p of problems) console.log(`FAIL ${p}`);
console.log(`\nLinks: ${problems.length ? `${problems.length} problem(s)` : 'pass'}.`);
process.exitCode = problems.length ? 1 : 0;

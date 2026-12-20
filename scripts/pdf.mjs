// npm run pdf: prints the home page with its print stylesheet (app/print.css) to
// public/Joffrey-Getalada-Agency-Partner.pdf using headless Chrome or Edge, and
// fails unless the result is exactly one page. Needs `npm run build` first (or
// AUDIT_URL pointing at a running server).
import { readFile, writeFile } from 'node:fs/promises';
import { launchBrowser } from './lib/browser.mjs';
import { countPdfPages, PDF_PATH } from './lib/pdf-pages.mjs';
import { BASE_URL, ensureServer } from './lib/server.mjs';

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://joffrey-agency-partner.vercel.app').replace(/\/$/, '');

async function main() {
  const stop = await ensureServer();
  const browser = await launchBrowser();
  try {
    const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' });
    const page = await context.newPage();
    await page.goto(BASE_URL, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    // Links in the PDF must point at the live site, not the local server.
    await page.evaluate(
      ({ origin, site }) => {
        for (const a of document.querySelectorAll('a[href]')) {
          if (a.href.startsWith(origin)) a.href = site + a.href.slice(origin.length);
        }
      },
      { origin: new URL(BASE_URL).origin, site: SITE_URL },
    );
    await page.emulateMedia({ media: 'print' });
    const pdf = await page.pdf({ preferCSSPageSize: true, printBackground: true, tagged: true });
    await writeFile(PDF_PATH, pdf);
    const { pages, count } = countPdfPages(await readFile(PDF_PATH));
    console.log(`${PDF_PATH}: ${pages} page(s) (page tree says ${count}), ${Math.round(pdf.length / 1024)} KB`);
    if (pages !== 1 || (count !== null && count !== 1)) {
      console.error('The agency one-pager must be exactly 1 page. Tighten app/print.css.');
      process.exitCode = 1;
    }
  } finally {
    await browser.close();
    await stop();
  }
}

await main();

// Lighthouse audit, mobile and desktop, against the production server.
// Three runs per form factor; the median run (Lighthouse's own pick) is scored
// against the budget:
//   mobile:  Performance >= 90, Accessibility, Best Practices and SEO >= 95,
//            LCP < 2.5 s, CLS < 0.1, TBT < 200 ms
//   desktop: the same.
// Reports: audit/lighthouse/<form-factor>-<run>.html and .json, summary.json.
//
//   node scripts/audit-lighthouse.mjs [--runs=3] [--only=mobile|desktop]
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import * as chromeLauncher from 'chrome-launcher';
import lighthouse from 'lighthouse';
import desktopConfig from 'lighthouse/core/config/desktop-config.js';
import { computeMedianRun } from 'lighthouse/core/lib/median-run.js';
import { browserPath } from './lib/browser.mjs';
import { BASE_URL, ensureServer } from './lib/server.mjs';

const args = Object.fromEntries(
  process.argv.slice(2).map((a) => {
    const [k, v] = a.replace(/^--/, '').split('=');
    return [k, v ?? true];
  }),
);
const RUNS = Number(args.runs) || 3;
const FORM_FACTORS = args.only ? [args.only] : ['mobile', 'desktop'];
const OUT = join('audit', 'lighthouse');
const BUDGET = {
  performance: 90,
  accessibility: 95,
  'best-practices': 95,
  seo: 95,
  lcp: 2500,
  cls: 0.1,
  tbt: 200,
};

const problems = [];
const summary = {};

async function runOnce(formFactor) {
  const chrome = await chromeLauncher.launch({
    chromePath: browserPath(),
    chromeFlags: ['--headless=new', '--no-first-run', '--disable-extensions'],
  });
  try {
    const options = {
      port: chrome.port,
      output: ['json', 'html'],
      logLevel: 'error',
      onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo'],
    };
    const result = await lighthouse(BASE_URL, options, formFactor === 'desktop' ? desktopConfig : undefined);
    return result;
  } finally {
    await chrome.kill();
  }
}

function pick(lhr) {
  const audit = (id) => lhr.audits[id]?.numericValue;
  return {
    performance: Math.round(lhr.categories.performance.score * 100),
    accessibility: Math.round(lhr.categories.accessibility.score * 100),
    'best-practices': Math.round(lhr.categories['best-practices'].score * 100),
    seo: Math.round(lhr.categories.seo.score * 100),
    fcp: Math.round(audit('first-contentful-paint')),
    lcp: Math.round(audit('largest-contentful-paint')),
    tbt: Math.round(audit('total-blocking-time')),
    cls: Number(audit('cumulative-layout-shift').toFixed(3)),
    si: Math.round(audit('speed-index')),
    transferKb: Math.round(audit('total-byte-weight') / 1024),
    lcpElement: lhr.audits['largest-contentful-paint-element']?.details?.items?.[0]?.items?.[0]?.node?.snippet ?? null,
    jsKb: Math.round(
      (lhr.audits['network-requests']?.details?.items ?? [])
        .filter((r) => r.resourceType === 'Script')
        .reduce((sum, r) => sum + (r.transferSize || 0), 0) / 1024,
    ),
    failedAudits: Object.values(lhr.audits)
      .filter((a) => a.score !== null && a.score < 0.9 && a.scoreDisplayMode !== 'informative' && a.scoreDisplayMode !== 'manual' && a.scoreDisplayMode !== 'notApplicable')
      .map((a) => `${a.id} (${a.displayValue || a.score})`),
  };
}

const stop = await ensureServer();
await mkdir(OUT, { recursive: true });
try {
  for (const formFactor of FORM_FACTORS) {
    const runs = [];
    for (let i = 1; i <= RUNS; i += 1) {
      const result = await runOnce(formFactor);
      const [json, html] = result.report;
      await writeFile(join(OUT, `${formFactor}-${i}.json`), json);
      await writeFile(join(OUT, `${formFactor}-${i}.html`), html);
      runs.push(result.lhr);
      const s = pick(result.lhr);
      console.log(
        `${formFactor} run ${i}: perf ${s.performance}, a11y ${s.accessibility}, bp ${s['best-practices']}, seo ${s.seo}, ` +
          `LCP ${s.lcp} ms, TBT ${s.tbt} ms, CLS ${s.cls}, FCP ${s.fcp} ms`,
      );
    }
    const median = computeMedianRun(runs);
    const s = pick(median);
    s.runs = runs.map((lhr) => pick(lhr).performance);
    summary[formFactor] = s;

    for (const key of ['performance', 'accessibility', 'best-practices', 'seo']) {
      if (s[key] < BUDGET[key]) problems.push(`${formFactor} ${key} ${s[key]} < ${BUDGET[key]}`);
    }
    if (s.lcp >= BUDGET.lcp) problems.push(`${formFactor} LCP ${s.lcp} ms >= ${BUDGET.lcp} ms`);
    if (s.cls >= BUDGET.cls) problems.push(`${formFactor} CLS ${s.cls} >= ${BUDGET.cls}`);
    if (s.tbt >= BUDGET.tbt) problems.push(`${formFactor} TBT ${s.tbt} ms >= ${BUDGET.tbt} ms`);
    console.log(`${formFactor} median: ${JSON.stringify({ ...s, failedAudits: undefined })}`);
    if (s.failedAudits.length) console.log(`  audits under 0.9: ${s.failedAudits.join(', ')}`);
  }
} finally {
  await stop();
}

await writeFile(join(OUT, 'summary.json'), JSON.stringify({ budget: BUDGET, summary, problems }, null, 2));
for (const p of problems) console.log(`FAIL ${p}`);
console.log(`\nLighthouse: ${problems.length ? `${problems.length} problem(s)` : 'pass'}.`);
process.exitCode = problems.length ? 1 : 0;

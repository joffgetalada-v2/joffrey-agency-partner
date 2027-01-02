// Scroll audit. Scrolls the page slowly, the way a reader would, at 390×844,
// 1440×900 and 3840×2160, then again with reduced motion, and checks that:
//  - every [data-reveal] element ends fully visible (each one animates once);
//  - the pinned parts (globe journey, How it works stage, Recent work gallery)
//    pin and then let go, and the gallery reaches its last card (on phones,
//    swiping the row reaches it);
//  - the journey turns through all three regions and the story through all
//    four steps;
//  - nothing shifts (layout-shift entries) and no task runs over 50 ms while
//    scrolling;
//  - the header keeps its height and shows "Send me a ticket" once the hero
//    is gone, the reading-progress bar fills, and at most one Services tile
//    opens by itself at a time, without taking focus;
//  - with reduced motion everything shows at once, finished, and nothing is
//    pinned or opens by itself;
//  - the page is no taller than its limit (MAX_HEIGHT): effects must not add length.
// Screenshots at several scroll positions go to audit/scroll/ (not in git).
//
//   node scripts/audit-scroll.mjs
//   node scripts/audit-scroll.mjs --only=1440x900 --mode=normal
import { mkdir, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { launchBrowser } from './lib/browser.mjs';
import { BASE_URL, ensureServer } from './lib/server.mjs';

const OUT_DIR = join('audit', 'scroll');
// The tallest the page may be, in px. The scroll upgrade had to keep the page no
// longer than it was before (12307 and 15591 px on 20 Dec 2026). Content added
// since then, the website care plans, the product card and the Script Tag and
// Tracking Rescue package, brought it to 13408 and 17945 px on 2 Jan 2027.
// Raise these only for new content, never for an effect.
const MAX_HEIGHT = { '1440x900': 13450, '390x844': 18000 };
const VIEWPORTS = [
  { w: 390, h: 844, phone: true },
  { w: 1440, h: 900 },
  { w: 3840, h: 2160 },
];
const SHOTS = 12;

const args = Object.fromEntries(
  process.argv.slice(2).map((arg) => {
    const [key, value = 'true'] = arg.replace(/^--/, '').split('=');
    return [key, value];
  }),
);
const onlySizes = args.only ? new Set(args.only.split(',')) : null;
const modes = args.mode ? [args.mode] : ['normal', 'reduce'];

function contextFor(vp, mode) {
  return {
    viewport: { width: vp.w, height: vp.h },
    deviceScaleFactor: vp.phone ? 2 : 1,
    isMobile: Boolean(vp.phone),
    hasTouch: Boolean(vp.phone),
    reducedMotion: mode === 'reduce' ? 'reduce' : 'no-preference',
  };
}

// --- In the page -------------------------------------------------------------
function installObservers() {
  const describe = (node) => {
    if (!node || !node.tagName) return String(node?.nodeName || 'node');
    const cls = typeof node.className === 'string' ? node.className.trim().split(/\s+/).slice(0, 2).join('.') : '';
    return `${node.tagName.toLowerCase()}${node.id ? `#${node.id}` : ''}${cls ? `.${cls}` : ''}`;
  };
  window.__scrollAudit = { shifts: [], longTasks: [] };
  new PerformanceObserver((list) => {
    for (const entry of list.getEntries()) {
      if (entry.hadRecentInput) continue;
      window.__scrollAudit.shifts.push({
        value: Number(entry.value.toFixed(5)),
        at: Math.round(scrollY),
        sources: (entry.sources || []).map((s) => describe(s.node)),
      });
    }
  }).observe({ type: 'layout-shift', buffered: false });
  new PerformanceObserver((list) => {
    for (const entry of list.getEntries()) {
      window.__scrollAudit.longTasks.push({ duration: Math.round(entry.duration), at: Math.round(scrollY) });
    }
  }).observe({ type: 'longtask', buffered: false });
}

function sample() {
  const sticky = (selector) => {
    const el = document.querySelector(selector);
    if (!el) return null;
    const s = getComputedStyle(el);
    if (s.position !== 'sticky' || s.display === 'none') return { sticky: false };
    const box = el.getBoundingClientRect();
    const parent = el.parentElement.getBoundingClientRect();
    return { sticky: true, top: box.top, stickyTop: parseFloat(s.top) || 0, parentTop: parent.top };
  };
  const header = document.querySelector('.site-header');
  const cta = header.querySelector('.header-cta');
  const cards = document.querySelectorAll('.gallery-track .work-card');
  const last = cards[cards.length - 1]?.getBoundingClientRect();
  const bar = document.querySelector('.progress-bar');
  const barTransform = bar ? getComputedStyle(bar).transform : 'none';
  return {
    y: Math.round(scrollY),
    headerHeight: header.offsetHeight,
    cta: header.getAttribute('data-cta'),
    ctaOpacity: cta ? Number(getComputedStyle(cta).opacity) : 0,
    region: document.querySelector('[data-journey]')?.getAttribute('data-region') ?? null,
    step: document.querySelector('[data-story]')?.getAttribute('data-step') ?? null,
    journey: sticky('.journey-sticky'),
    story: sticky('.story-stage'),
    gallery: sticky('.gallery-sticky'),
    galleryPinned: Boolean(document.querySelector('[data-gallery][data-pinned]')),
    lastCardIn: last ? last.left >= -1 && last.right <= innerWidth + 1 && last.top < innerHeight && last.bottom > 0 : false,
    progress: barTransform === 'none' ? null : new DOMMatrixReadOnly(barTransform).a,
    openTiles: document.querySelectorAll('.tile[data-open="true"]').length,
  };
}

async function scrollBy(dy) {
  window.scrollBy({ top: dy, behavior: 'instant' });
  await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
}

function revealState() {
  const describe = (el) => {
    const cls = typeof el.className === 'string' ? el.className.trim().split(/\s+/).slice(0, 2).join('.') : '';
    const text = (el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 32);
    return `${el.tagName.toLowerCase()}${cls ? `.${cls}` : ''} "${text}"`;
  };
  const shown = (el) => Number(getComputedStyle(el).opacity) > 0.999;
  // The gallery row moves with an inline transform of its own; only opacity counts there.
  const still = (el) => Boolean(el.style.transform) || getComputedStyle(el).transform === 'none';
  const hidden = [];
  let total = 0;
  for (const el of document.querySelectorAll('[data-reveal]')) {
    if (!el.getClientRects().length) continue; // not rendered at this size
    total += 1;
    const parts = el.getAttribute('data-reveal') === 'group' ? [el, ...el.children] : [el];
    const words = [...el.querySelectorAll('[data-split] .wi'), ...(el.matches('[data-split]') ? el.querySelectorAll('.wi') : [])];
    const ok =
      el.classList.contains('is-in') &&
      parts.every((part) => shown(part) && still(part)) &&
      words.every((word) => getComputedStyle(word).transform === 'none');
    if (!ok) hidden.push(describe(el));
  }
  return { total, hidden };
}

// --- One viewport, one motion mode ----------------------------------------------
async function runCase(browser, vp, mode) {
  const name = `${vp.w}x${vp.h}`;
  const problems = [];
  const context = await browser.newContext(contextFor(vp, mode));
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`));
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(`console: ${msg.text()}`);
  });
  await page.goto(BASE_URL, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  // At desktop sizes the WebGL globe loads once the page is quiet; let it settle
  // first, so its start-up isn't counted as a scroll-time long task.
  if (mode === 'normal' && vp.w >= 1024) {
    await page
      .waitForFunction(() => document.querySelector('.globe')?.getAttribute('data-globe-mode') === 'webgl', null, { timeout: 10_000 })
      .catch(() => problems.push('the WebGL globe did not load within 10 s'));
  }
  await page.waitForTimeout(600);

  // Reduced motion: everything is there at once, before any scrolling.
  if (mode === 'reduce') {
    const atOnce = await page.evaluate(() => {
      const visible = (el) => el.getClientRects().length > 0 && getComputedStyle(el).display !== 'none';
      const hidden = [...document.querySelectorAll('[data-reveal]')].filter(
        (el) => visible(el) && (!el.classList.contains('is-in') || Number(getComputedStyle(el).opacity) < 0.999),
      ).length;
      const movedWords = [...document.querySelectorAll('[data-split] .wi')].filter((w) => getComputedStyle(w).transform !== 'none').length;
      const pinned = ['.journey-sticky', '.story-stage', '.gallery-sticky', '.offer'].filter((selector) =>
        [...document.querySelectorAll(selector)].some((el) => visible(el) && getComputedStyle(el).position === 'sticky'),
      );
      const unfinishedScenes = [...document.querySelectorAll('.scene')].filter(
        (scene) => visible(scene) && parseFloat(getComputedStyle(scene).getPropertyValue('--p')) !== 1,
      ).length;
      return {
        hidden,
        movedWords,
        pinned,
        galleryPinned: Boolean(document.querySelector('[data-gallery][data-pinned]')),
        unfinishedScenes,
        progressBar: getComputedStyle(document.querySelector('.progress')).display !== 'none',
      };
    });
    if (atOnce.hidden || atOnce.movedWords) problems.push(`reduced motion: ${atOnce.hidden} reveal(s) and ${atOnce.movedWords} heading word(s) not shown at once`);
    if (atOnce.pinned.length || atOnce.galleryPinned) problems.push(`reduced motion: still pinned (${[...atOnce.pinned, atOnce.galleryPinned ? 'gallery' : ''].filter(Boolean).join(', ')})`);
    if (atOnce.unfinishedScenes) problems.push(`reduced motion: ${atOnce.unfinishedScenes} How it works mock(s) not in their final state`);
    if (atOnce.progressBar) problems.push('reduced motion: the reading-progress bar still shows');
  }

  // The measured pass: slow, even steps from top to bottom.
  await page.evaluate(installObservers);
  const height0 = await page.evaluate(() => document.documentElement.scrollHeight);
  const step = Math.round(vp.h / 8);
  const samples = [await page.evaluate(sample)];
  let paused = false;
  for (let guard = 0; guard < 2000; guard += 1) {
    const before = samples[samples.length - 1].y;
    await page.evaluate(scrollBy, step);
    await page.waitForTimeout(30);
    const s = await page.evaluate(sample);
    samples.push(s);
    if (s.y === before) break; // reached the bottom
    // The gallery's row eases into place over 0.6 s. Once the gallery lets go,
    // pause as a reader would, so the last card is judged where it ends up.
    const g = s.gallery;
    if (!paused && s.galleryPinned && g?.sticky && g.parentTop < g.stickyTop - 20 && g.top < g.stickyTop - 1.5) {
      paused = true;
      await page.waitForTimeout(700);
      samples.push(await page.evaluate(sample));
    }
  }
  await page.waitForTimeout(1500); // let the last reveals finish
  const end = await page.evaluate(sample);
  const { shifts, longTasks } = await page.evaluate(() => window.__scrollAudit);
  const reveals = await page.evaluate(revealState);
  const pageHeight = await page.evaluate(() => document.documentElement.scrollHeight);
  const focusTaken = await page.evaluate(() => {
    const el = document.activeElement;
    return el && el !== document.body && el !== document.documentElement ? el.outerHTML.slice(0, 80) : null;
  });

  // Reveals, shifts, long tasks.
  if (reveals.hidden.length) problems.push(`${reveals.hidden.length} of ${reveals.total} reveals not fully visible at the end: ${reveals.hidden.slice(0, 6).join('; ')}`);
  const shiftTotal = shifts.reduce((sum, s) => sum + s.value, 0);
  if (shiftTotal >= 0.001) {
    problems.push(`layout shifts while scrolling (total ${shiftTotal.toFixed(4)}): ${shifts.slice(0, 5).map((s) => `${s.value} at y=${s.at} [${s.sources.join(', ')}]`).join('; ')}`);
  }
  if (longTasks.length) problems.push(`long tasks while scrolling: ${longTasks.map((t) => `${t.duration} ms at y=${t.at}`).join(', ')}`);

  // Header: same height all the way; "Send me a ticket" once the hero is gone.
  const heights = new Set(samples.map((s) => s.headerHeight));
  if (heights.size > 1) problems.push(`header height changed while scrolling: ${[...heights].join(', ')} px`);
  if (samples[0].cta !== 'off') problems.push('"Send me a ticket" shows in the header before the hero is scrolled away');
  if (end.cta !== 'on' || end.ctaOpacity < 0.999) problems.push('"Send me a ticket" is not showing in the header at the end of the page');

  // Reading-progress bar (hidden with reduced motion).
  if (mode === 'normal') {
    if (samples[0].progress === null || samples[0].progress > 0.02) problems.push(`progress bar should start empty, got ${samples[0].progress}`);
    if (end.progress === null || end.progress < 0.98) problems.push(`progress bar should end full, got ${end.progress}`);
  }

  // Pinned parts pin, then let go; the journey and the story go through every stage.
  const pins = {};
  for (const key of ['journey', 'story', 'gallery']) {
    let pinned = false;
    let released = false;
    let applies = false;
    for (const s of samples) {
      const st = s[key];
      if (!st?.sticky) continue;
      if (key === 'gallery' && !s.galleryPinned) continue;
      applies = true;
      if (Math.abs(st.top - st.stickyTop) < 1.5 && st.parentTop < st.stickyTop - 20) pinned = true;
      if (pinned && st.top < st.stickyTop - 20) released = true;
    }
    pins[key] = { applies, pinned, released };
    if (mode === 'reduce' && applies) problems.push(`reduced motion: the ${key} is pinned`);
    if (applies && (!pinned || !released)) problems.push(`the ${key} ${pinned ? 'never let go' : 'never pinned'}`);
  }
  const regions = [...new Set(samples.map((s) => s.region).filter(Boolean))];
  const steps = [...new Set(samples.map((s) => s.step).filter(Boolean))];
  if (pins.journey.applies && regions.join() !== 'uk,anz,us') problems.push(`the globe journey went through ${regions.join(', ') || 'no regions'} (expected uk, anz, us in order)`);
  if (pins.story.applies && !['0', '1', '2', '3'].every((s) => steps.includes(s))) problems.push(`the story showed steps ${steps.join(', ')} of 0-3`);
  let gallery = { pinned: pins.gallery.applies, reachedLast: samples.some((s) => s.galleryPinned && s.lastCardIn) };
  if (pins.gallery.applies && !gallery.reachedLast) problems.push('the pinned gallery never showed its last card in full');
  if (!pins.gallery.applies) {
    // Not pinned (phones, reduced motion): swiping the row reaches the last card.
    gallery = await page.evaluate(async () => {
      const track = document.querySelector('.gallery-track');
      if (!track) return { pinned: false, swipe: 'missing' };
      if (track.scrollWidth <= track.clientWidth + 1) return { pinned: false, swipe: 'fits' };
      track.scrollIntoView({ block: 'center', behavior: 'instant' });
      track.scrollTo({ left: track.scrollWidth, behavior: 'instant' });
      await new Promise((resolve) => setTimeout(resolve, 400));
      const cards = track.querySelectorAll('.work-card');
      const last = cards[cards.length - 1].getBoundingClientRect();
      const box = track.getBoundingClientRect();
      const reachedLast = last.left >= box.left - 1 && last.right <= box.right + 1;
      const snap = getComputedStyle(track).scrollSnapType;
      track.scrollTo({ left: 0, behavior: 'instant' });
      return { pinned: false, swipe: 'scrolls', reachedLast, snap };
    });
    if (gallery.swipe === 'missing') problems.push('no gallery row found');
    if (gallery.swipe === 'scrolls' && !gallery.reachedLast) problems.push('swiping the gallery row does not reach the last card');
  }

  // Services tiles: on touch screens one opens by itself at a time (not with
  // reduced motion), and nothing that opens by itself takes focus.
  const maxOpen = Math.max(...samples.map((s) => s.openTiles));
  if (maxOpen > 1) problems.push(`${maxOpen} Services tiles were open at once while scrolling`);
  if (mode === 'reduce' && maxOpen > 0) problems.push('reduced motion: a Services tile opened by itself');
  if (vp.phone && mode === 'normal' && maxOpen === 0) problems.push('on a touch screen no Services tile opened by itself');
  if (focusTaken) problems.push(`focus moved while scrolling, to ${focusTaken}`);

  // Page length: steady while scrolling (1 px is rounding) and within its limit.
  const limit = MAX_HEIGHT[name];
  if (Math.abs(pageHeight - height0) > 1) problems.push(`page height changed while scrolling: ${height0} to ${pageHeight} px`);
  if (limit && pageHeight > limit) problems.push(`page is taller than its limit: ${pageHeight} > ${limit} px`);

  // Screenshots at even scroll positions, reached by scrolling gradually.
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await page.waitForTimeout(400);
  const max = pageHeight - vp.h;
  const shots = [];
  let y = 0;
  for (let i = 0; i < SHOTS; i += 1) {
    const target = Math.round((max * i) / (SHOTS - 1));
    while (y < target) {
      const dy = Math.min(Math.round(vp.h / 2), target - y);
      await page.evaluate(scrollBy, dy);
      y += dy;
      await page.waitForTimeout(40);
    }
    await page.waitForTimeout(800);
    const file = join(OUT_DIR, `${name}-${mode}-${String(i + 1).padStart(2, '0')}.jpg`);
    await page.screenshot({ path: file, type: 'jpeg', quality: 72 });
    shots.push(file);
  }

  if (errors.length) problems.push(...errors);
  await context.close();
  return {
    viewport: name,
    mode,
    pageHeight,
    limit: limit ?? null,
    regions,
    storySteps: steps,
    pins,
    gallery,
    reveals: { total: reveals.total, hidden: reveals.hidden.length },
    shiftTotal: Number(shiftTotal.toFixed(5)),
    longTasks: longTasks.length,
    samples: samples.length,
    shots,
    problems,
    pass: problems.length === 0,
  };
}

const stop = await ensureServer();
await rm(OUT_DIR, { recursive: true, force: true });
await mkdir(OUT_DIR, { recursive: true });
const browser = await launchBrowser();
const results = [];
try {
  for (const vp of VIEWPORTS) {
    const name = `${vp.w}x${vp.h}`;
    if (onlySizes && !onlySizes.has(name)) continue;
    for (const mode of modes) {
      const result = await runCase(browser, vp, mode);
      results.push(result);
      const extra = [
        `height ${result.pageHeight}${result.limit ? ` (limit ${result.limit})` : ''}`,
        result.regions.length ? `regions ${result.regions.join('>')}` : '',
        result.storySteps.length ? `steps ${result.storySteps.join('')}` : '',
        result.pins.gallery.applies ? 'gallery pinned' : `gallery ${result.gallery.swipe ?? 'row'}`,
        `shifts ${result.shiftTotal}`,
        `long tasks ${result.longTasks}`,
      ]
        .filter(Boolean)
        .join(', ');
      console.log(`${result.pass ? 'PASS' : 'FAIL'} ${name.padEnd(10)} ${mode.padEnd(7)} ${extra}`);
      for (const problem of result.problems) console.log(`     - ${problem}`);
    }
  }
} finally {
  await browser.close();
  await stop();
}

await writeFile(join('audit', 'scroll.json'), JSON.stringify(results, null, 2));
const failed = results.filter((r) => !r.pass);
console.log(`\nScroll: ${results.length - failed.length}/${results.length} passed. Screenshots in ${OUT_DIR}/.`);
process.exitCode = failed.length ? 1 : 0;

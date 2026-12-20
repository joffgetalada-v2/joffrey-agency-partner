// Responsive audit: every viewport from the brief, with normal and reduced motion.
// Checks horizontal overflow, the hero headline, the globe, tap targets, cut-off text,
// anchor offsets and the pinned story, and saves full-page screenshots to audit/screenshots/.
//
//   node scripts/audit-responsive.mjs                 all viewports, both motion modes
//   node scripts/audit-responsive.mjs --only=320x568,3840x2160 --mode=normal
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { PNG } from 'pngjs';
import { launchBrowser } from './lib/browser.mjs';
import { BASE_URL, ensureServer } from './lib/server.mjs';

const OUT_DIR = 'audit';
const SHOT_DIR = join(OUT_DIR, 'screenshots');

const VIEWPORTS = [
  { w: 320, h: 568 },
  { w: 360, h: 800 },
  { w: 390, h: 844 },
  { w: 430, h: 932 },
  { w: 844, h: 390 },
  { w: 768, h: 1024 },
  { w: 1024, h: 768 },
  { w: 1280, h: 800 },
  { w: 1440, h: 900 },
  { w: 1920, h: 1080 },
  { w: 2560, h: 1440 },
  { w: 3440, h: 1440 },
  { w: 3840, h: 2160 },
  { w: 5120, h: 1440 },
  { w: 5120, h: 2880 },
  // 200% browser zoom on a 1280×800 window: half the CSS pixels at twice the density.
  { w: 640, h: 400, dpr: 2, name: 'zoom200-1280x800' },
];

const args = Object.fromEntries(
  process.argv.slice(2).map((arg) => {
    const [key, value = 'true'] = arg.replace(/^--/, '').split('=');
    return [key, value];
  }),
);
const onlySizes = args.only ? new Set(args.only.split(',')) : null;
const modes = args.mode ? [args.mode] : ['normal', 'reduce'];
const skipShots = args.shots === 'false';

function deviceFor({ w, h, dpr }) {
  const phone = Math.min(w, h) <= 500 && Math.max(w, h) <= 1000;
  const touch = phone || (Math.max(w, h) <= 1366 && Math.min(w, h) <= 1024 && w <= 1024);
  return {
    viewport: { width: w, height: h },
    deviceScaleFactor: dpr ?? (phone ? 2 : 1),
    isMobile: phone,
    hasTouch: touch,
  };
}

// Runs in the page: layout facts at the current scroll position.
function measureTop() {
  const rect = (el) => (el ? el.getBoundingClientRect().toJSON() : null);
  const h1s = [...document.querySelectorAll('h1')];
  const h1 = h1s[0];
  const header = document.querySelector('.site-header');
  const hero = document.querySelector('.hero');
  const copy = document.querySelector('.hero-copy');
  const stage = document.querySelector('.globe-stage');
  const style = h1 ? getComputedStyle(h1) : null;
  return {
    h1Count: h1s.length,
    h1Text: h1?.textContent.trim(),
    h1: rect(h1),
    h1Opacity: style ? Number(style.opacity) : 0,
    h1Visibility: style?.visibility,
    header: rect(header),
    hero: rect(hero),
    copy: rect(copy),
    stage: rect(stage),
    globeMode: document.querySelector('.globe')?.getAttribute('data-globe-mode'),
    hasCanvas: Boolean(stage?.querySelector('canvas')),
    hasStaticSvg: Boolean(stage?.querySelector('.globe-static svg')),
    innerWidth,
    innerHeight,
  };
}

// Runs in the page after scrolling through: overflow, cut-off text and tap targets.
function measurePage(touch) {
  const doc = document.documentElement;
  const width = doc.clientWidth;
  const describe = (el) => {
    const cls = typeof el.className === 'string' ? el.className.trim().split(/\s+/).slice(0, 2).join('.') : '';
    const text = (el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 40);
    return `${el.tagName.toLowerCase()}${el.id ? `#${el.id}` : ''}${cls ? `.${cls}` : ''}${text ? ` "${text}"` : ''}`;
  };
  const visible = (el) => {
    const r = el.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) return false;
    for (let node = el; node; node = node.parentElement) {
      const s = getComputedStyle(node);
      if (s.display === 'none' || s.visibility === 'hidden' || Number(s.opacity) === 0) return false;
    }
    return true;
  };

  // body has overflow-x: clip as a safety net, so scrollWidth alone can't see an
  // overflow. Look for anything that pokes past the viewport edge and isn't
  // contained by a clipping box of its own (decoration inside the hero, say).
  const contained = (el) => {
    for (let node = el.parentElement; node && node !== document.body; node = node.parentElement) {
      const s = getComputedStyle(node);
      if (s.overflowX !== 'visible') {
        const r = node.getBoundingClientRect();
        if (r.left >= -0.5 && r.right <= width + 0.5) return true;
      }
    }
    return false;
  };
  const offenders = [];
  for (const el of document.body.querySelectorAll('*')) {
    const r = el.getBoundingClientRect();
    if (r.width === 0 || (r.right <= width + 0.5 && r.left >= -0.5)) continue;
    if (!visible(el) || contained(el)) continue;
    offenders.push(`${describe(el)} [${Math.round(r.left)}..${Math.round(r.right)}]`);
    if (offenders.length > 12) break;
  }
  const overflowX = doc.scrollWidth > width || document.body.scrollWidth > width || offenders.length > 0;

  // Text that runs past the edge of a box that clips it. Decoration that is clipped on
  // purpose (the globe glow) isn't text, so it doesn't count. The Recent work row
  // scrolls sideways on purpose (swipe on phones, pinned on desktop), so its frame
  // is skipped; each card is still checked on its own.
  const clipped = [];
  for (const el of document.body.querySelectorAll('*')) {
    if (el.closest('.sr-only, .skip-link, .nav-long, svg')) continue;
    if (el.matches('.gallery-sticky, .gallery-track')) continue;
    const s = getComputedStyle(el);
    if (s.overflowX === 'visible' && s.overflowY === 'visible') continue;
    if (!visible(el)) continue;
    const box = el.getBoundingClientRect();
    const left = box.left + el.clientLeft;
    const top = box.top + el.clientTop;
    const right = left + el.clientWidth;
    const bottom = top + el.clientHeight;
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      if (!node.textContent.trim() || !visible(node.parentElement)) continue;
      const range = document.createRange();
      range.selectNodeContents(node);
      const cut = [...range.getClientRects()].some(
        (r) => r.width > 0 && (r.right > right + 1 || r.left < left - 1 || r.bottom > bottom + 1 || r.top < top - 1),
      );
      if (cut) {
        clipped.push(`${describe(el)} cuts "${node.textContent.trim().slice(0, 30)}"`);
        break;
      }
    }
    if (clipped.length > 12) break;
  }

  const smallTargets = [];
  if (touch) {
    const selector = 'a[href], button, summary, input, select, textarea, [role="button"]';
    for (const el of document.querySelectorAll(selector)) {
      if (el.classList.contains('skip-link') || !visible(el)) continue;
      const s = getComputedStyle(el);
      // WCAG 2.5.8 exempts links inside a sentence; everything else gets 44 × 44.
      const inlineInText = s.display === 'inline' && el.parentElement && el.parentElement.textContent.trim() !== el.textContent.trim();
      if (inlineInText) continue;
      const r = el.getBoundingClientRect();
      if (r.height < 43.5 || r.width < 43.5) smallTargets.push(`${describe(el)} ${Math.round(r.width)}×${Math.round(r.height)}`);
    }
  }

  return {
    scrollWidth: doc.scrollWidth,
    clientWidth: width,
    overflowX,
    offenders,
    clipped,
    smallTargets,
    pageHeight: doc.scrollHeight,
  };
}

function inside(inner, outer, tolerance = 1) {
  return (
    inner.left >= outer.left - tolerance &&
    inner.right <= outer.right + tolerance &&
    inner.top >= outer.top - tolerance &&
    inner.bottom <= outer.bottom + tolerance
  );
}

function overlapArea(a, b) {
  const x = Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left));
  const y = Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
  return x * y;
}

async function scrollThrough(page) {
  // Step through the page like a reader; record the story step seen at each stop and
  // confirm every scroll lands where it was sent (nothing traps the scroll).
  const { height, vh, perStep } = await page.evaluate(() => {
    // Scroll that one story step gets while the stage is pinned (the story's
    // progress is shared evenly between its four steps).
    const stage = document.querySelector('.story-stage');
    const pinned = stage && getComputedStyle(stage).position === 'sticky' && getComputedStyle(stage).display !== 'none';
    return {
      height: document.documentElement.scrollHeight,
      vh: innerHeight,
      perStep: pinned ? (stage.parentElement.offsetHeight - stage.offsetHeight) / 4 : Infinity,
    };
  });
  // Sample finer than one story step, so a continuous scroll's every step is seen.
  const step = Math.max(80, Math.min(Math.round(vh * 0.45), Math.floor(perStep * 0.8)));
  const steps = new Set();
  let trapped = null;
  for (let y = 0; y <= height; y += step) {
    const landed = await page.evaluate(async (target) => {
      window.scrollTo({ top: target, behavior: 'instant' });
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      const max = document.documentElement.scrollHeight - innerHeight;
      const story = document.querySelector('[data-story]');
      return { y: scrollY, expected: Math.min(target, max), step: story?.getAttribute('data-step') };
    }, y);
    if (landed.step) steps.add(landed.step);
    if (Math.abs(landed.y - landed.expected) > 2 && !trapped) trapped = landed;
    await page.waitForTimeout(40);
  }
  await page.waitForTimeout(700); // let the last reveals finish
  return { storySteps: [...steps].sort(), trapped };
}

// Follow the hero's 'See how it works' link the way a visitor would, then check the
// heading it lands on isn't hidden under the fixed header.
async function checkAnchor(page) {
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await page.waitForTimeout(150);
  await page.locator('.hero a[href="#how-it-works"]').click();
  return page.evaluate(async () => {
    let last = -1;
    for (let i = 0; i < 40; i += 1) {
      await new Promise((resolve) => setTimeout(resolve, 120));
      if (Math.abs(scrollY - last) < 1) break;
      last = scrollY;
    }
    const heading = document.querySelector('#how-it-works h2');
    const header = document.querySelector('.site-header').getBoundingClientRect();
    const top = heading.getBoundingClientRect().top;
    return { ok: top >= header.bottom - 1 && top < innerHeight / 2, top: Math.round(top), headerBottom: Math.round(header.bottom) };
  });
}

// Chromium can't capture a surface much taller than 16k device pixels in one go (it
// repeats content past that), so tall pages are captured in slices and stitched.
async function fullPageShot(page, file) {
  const { width, height, dpr } = await page.evaluate(() => ({
    width: document.documentElement.clientWidth,
    height: document.documentElement.scrollHeight,
    dpr: window.devicePixelRatio,
  }));
  const sliceCss = Math.floor(8000 / dpr);
  if (height <= sliceCss) {
    await page.screenshot({ path: file, fullPage: true });
    return;
  }
  const out = new PNG({ width: Math.round(width * dpr), height: Math.round(height * dpr) });
  for (let y = 0; y < height; y += sliceCss) {
    const h = Math.min(sliceCss, height - y);
    const slice = PNG.sync.read(await page.screenshot({ fullPage: true, clip: { x: 0, y, width, height: h } }));
    const top = Math.round(y * dpr);
    PNG.bitblt(slice, out, 0, 0, Math.min(slice.width, out.width), Math.min(slice.height, out.height - top), 0, top);
  }
  await writeFile(file, PNG.sync.write(out));
}

async function runCase(browser, vp, mode) {
  const device = deviceFor(vp);
  const name = vp.name ?? `${vp.w}x${vp.h}`;
  const context = await browser.newContext({
    ...device,
    reducedMotion: mode === 'reduce' ? 'reduce' : 'no-preference',
  });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`));
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(`console: ${msg.text()}`);
  });

  await page.goto(BASE_URL, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(300);

  const top = await page.evaluate(measureTop);
  const problems = [];
  if (top.h1Count !== 1) problems.push(`expected 1 h1, found ${top.h1Count}`);
  if (!top.h1 || top.h1.top < 0 || top.h1.bottom > top.innerHeight) problems.push('hero headline not fully in the first screen');
  if (top.h1Opacity < 1 || top.h1Visibility !== 'visible') problems.push('hero headline hidden on load');
  if (top.h1 && top.header && top.h1.top < top.header.bottom) problems.push('hero headline under the header');
  if (!top.stage || !top.hero || !inside(top.stage, top.hero)) problems.push('globe outside the hero');
  if (top.copy && top.stage && overlapArea(top.copy, top.stage) > 0) problems.push('hero text overlaps the globe');

  // Give the WebGL globe its chance to load (idle callback after the load event).
  let globe = { mode: top.globeMode, canvas: top.hasCanvas, staticSvg: top.hasStaticSvg };
  if (mode === 'normal') {
    await page
      .waitForFunction(() => document.querySelector('.globe')?.getAttribute('data-globe-mode') === 'webgl', null, { timeout: 8000 })
      .catch(() => {});
    globe = await page.evaluate(() => ({
      mode: document.querySelector('.globe')?.getAttribute('data-globe-mode'),
      canvas: Boolean(document.querySelector('.globe-stage canvas')),
      staticSvg: Boolean(document.querySelector('.globe-static svg')),
      canvasSize: (() => {
        const c = document.querySelector('.globe-stage canvas');
        return c ? [c.width, c.height] : null;
      })(),
    }));
  } else if (top.globeMode !== 'static') {
    problems.push(`reduced motion should keep the static globe, got ${top.globeMode}`);
  }
  if (!globe.canvas && !globe.staticSvg) problems.push('no globe rendered');
  if (globe.canvasSize && Math.max(...globe.canvasSize) > 1600) problems.push(`globe canvas too large: ${globe.canvasSize}`);

  const scroll = await scrollThrough(page);
  if (scroll.trapped) problems.push(`scroll trapped near y=${scroll.trapped.expected}`);
  const storyPinned = await page.evaluate(() => {
    const stage = document.querySelector('.story-stage');
    return stage ? getComputedStyle(stage).position === 'sticky' && getComputedStyle(stage).display !== 'none' : false;
  });
  if (mode === 'reduce' && storyPinned) problems.push('story still pinned with reduced motion');
  if (storyPinned && !['0', '1', '2', '3'].every((s) => scroll.storySteps.includes(s))) {
    problems.push(`pinned story skipped steps: saw ${scroll.storySteps.join(',')}`);
  }

  const pageFacts = await page.evaluate(measurePage, device.hasTouch);
  if (pageFacts.overflowX) problems.push(`horizontal overflow: ${pageFacts.scrollWidth} > ${pageFacts.clientWidth} (${pageFacts.offenders.join('; ')})`);
  if (pageFacts.clipped.length) problems.push(`cut-off text: ${pageFacts.clipped.join('; ')}`);
  if (pageFacts.smallTargets.length) problems.push(`tap targets under 44 px: ${pageFacts.smallTargets.join('; ')}`);

  const anchor = await checkAnchor(page);
  if (!anchor.ok) problems.push(`after the "See how it works" jump, the heading is under the header or below the top half (${JSON.stringify(anchor)})`);

  if (!skipShots) {
    await page.evaluate(() => {
      history.replaceState(null, '', location.pathname);
      window.scrollTo({ top: 0, behavior: 'instant' });
    });
    await page.waitForTimeout(500);
    await fullPageShot(page, join(SHOT_DIR, `${name}-${mode}.png`));
  }

  if (errors.length) problems.push(...errors);
  await context.close();
  return {
    viewport: name,
    mode,
    touch: device.hasTouch,
    globe,
    storyPinned,
    storySteps: scroll.storySteps,
    pageHeight: pageFacts.pageHeight,
    problems,
    pass: problems.length === 0,
  };
}

const stop = await ensureServer();
await mkdir(SHOT_DIR, { recursive: true });
const browser = await launchBrowser();
const results = [];
try {
  for (const vp of VIEWPORTS) {
    const name = vp.name ?? `${vp.w}x${vp.h}`;
    if (onlySizes && !onlySizes.has(name) && !onlySizes.has(`${vp.w}x${vp.h}`)) continue;
    for (const mode of modes) {
      const result = await runCase(browser, vp, mode);
      results.push(result);
      const flag = result.pass ? 'PASS' : 'FAIL';
      console.log(`${flag} ${result.viewport.padEnd(18)} ${mode.padEnd(7)} globe=${result.globe.mode}${result.storyPinned ? ' pinned' : ''}`);
      for (const problem of result.problems) console.log(`     - ${problem}`);
    }
  }
} finally {
  await browser.close();
  await stop();
}

await mkdir(OUT_DIR, { recursive: true });
await writeFile(join(OUT_DIR, 'responsive.json'), JSON.stringify(results, null, 2));
const failed = results.filter((r) => !r.pass);
console.log(`\nResponsive: ${results.length - failed.length}/${results.length} passed.`);
process.exitCode = failed.length ? 1 : 0;

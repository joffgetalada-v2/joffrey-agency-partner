// Generates the favicon set from one SVG mark (a gold globe on ink with the
// Cebu dot), rendered by headless Chrome or Edge:
//   app/icon.svg              vector favicon
//   app/favicon.ico           16, 32 and 48 px (PNG-compressed ICO)
//   app/apple-icon.png        180 px, full bleed (iOS rounds the corners)
//   public/icons/icon-192.png, icon-512.png          manifest icons
//   public/icons/icon-maskable-512.png               full bleed, safe-zone padded
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { launchBrowser } from './lib/browser.mjs';

const INK = '#151513';
const GOLD = '#d6b46f';
const PAPER = '#f4f0e7';

// viewBox 0 0 64 64. `rounded` gives the tab-icon shape; `scale` shrinks the
// globe for the maskable icon's safe zone.
function mark({ rounded = true, scale = 1 } = {}) {
  const t = `translate(32 32) scale(${scale}) translate(-32 -32)`;
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">`,
    `<rect width="64" height="64" rx="${rounded ? 14 : 0}" fill="${INK}"/>`,
    `<g transform="${t}" fill="none" stroke="${GOLD}" stroke-linecap="round">`,
    `<circle cx="32" cy="32" r="19" stroke-width="2.8"/>`,
    `<ellipse cx="32" cy="32" rx="8" ry="19" stroke-width="1.7" stroke-opacity=".6"/>`,
    `<path d="M13 32h38" stroke-width="1.7" stroke-opacity=".6"/>`,
    `</g>`,
    `<g transform="${t}"><circle cx="43.5" cy="38.5" r="4.6" fill="${PAPER}" stroke="${INK}" stroke-width="1.6"/></g>`,
    `</svg>`,
  ].join('');
}

async function render(page, svg, size) {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(
    `<!doctype html><html><body style="margin:0;background:transparent">` +
      svg.replace('<svg ', `<svg width="${size}" height="${size}" style="display:block" `) +
      `</body></html>`,
  );
  return page.screenshot({ omitBackground: true, clip: { x: 0, y: 0, width: size, height: size } });
}

// ICO with PNG-compressed entries (supported by every current browser).
function packIco(images) {
  const header = Buffer.alloc(6 + images.length * 16);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(images.length, 4);
  let offset = header.length;
  images.forEach(({ size, png }, i) => {
    const entry = 6 + i * 16;
    header.writeUInt8(size >= 256 ? 0 : size, entry);
    header.writeUInt8(size >= 256 ? 0 : size, entry + 1);
    header.writeUInt8(0, entry + 2);
    header.writeUInt8(0, entry + 3);
    header.writeUInt16LE(1, entry + 4);
    header.writeUInt16LE(32, entry + 6);
    header.writeUInt32LE(png.length, entry + 8);
    header.writeUInt32LE(offset, entry + 12);
    offset += png.length;
  });
  return Buffer.concat([header, ...images.map((image) => image.png)]);
}

const browser = await launchBrowser();
try {
  const page = await browser.newPage();
  await mkdir(join('public', 'icons'), { recursive: true });

  const rounded = mark();
  const square = mark({ rounded: false });
  const maskable = mark({ rounded: false, scale: 0.78 });

  await writeFile(join('app', 'icon.svg'), `${rounded}\n`);

  const ico = [];
  for (const size of [16, 32, 48]) ico.push({ size, png: await render(page, rounded, size) });
  await writeFile(join('app', 'favicon.ico'), packIco(ico));

  await writeFile(join('app', 'apple-icon.png'), await render(page, square, 180));
  await writeFile(join('public', 'icons', 'icon-192.png'), await render(page, rounded, 192));
  await writeFile(join('public', 'icons', 'icon-512.png'), await render(page, rounded, 512));
  await writeFile(join('public', 'icons', 'icon-maskable-512.png'), await render(page, maskable, 512));
  console.log('Icons written: app/icon.svg, app/favicon.ico, app/apple-icon.png, public/icons/*.png');
} finally {
  await browser.close();
}

// Prepares the "Recent work" screenshots in public/work/.
//
// Source, in the brief's order of preference: images already in public/work/
// win; otherwise the store images on my portfolio site, which are my own
// full-page homepage captures (1000 × 2500). Each is cropped to the top of the
// page (1000 × 750, 4:3) and saved as WebP. next/image then serves AVIF or WebP at
// the size each card needs. The large Services tile gets a taller crop of the
// same capture (`<name>-tall.webp`, 1000 × 1600).
//
//   node scripts/work-images.mjs            fetch what's missing
//   node scripts/work-images.mjs --force    fetch and crop all again
import { existsSync } from 'node:fs';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import sharp from 'sharp';

const PORTFOLIO = 'https://portfolio-lyart-tau-55.vercel.app/works/';
const OUT = 'public/work';
const IMAGES = ['malbon', 'atomicgolf', 'timex', 'dashcamsrus', 'gameology'];
const WIDTH = 1000;
const HEIGHT = 750;
const TALL = { gameology: 1600 };
const force = process.argv.includes('--force');

await mkdir(OUT, { recursive: true });
for (const name of IMAGES) {
  const file = join(OUT, `${name}.webp`);
  const tallFile = TALL[name] ? join(OUT, `${name}-tall.webp`) : null;
  if (existsSync(file) && (!tallFile || existsSync(tallFile)) && !force) {
    console.log(`${file}: already there, kept`);
    continue;
  }
  const res = await fetch(`${PORTFOLIO}${name}.webp`);
  if (!res.ok) throw new Error(`${name}: portfolio answered ${res.status}`);
  const input = Buffer.from(await res.arrayBuffer());
  const meta = await sharp(input).metadata();
  const fullHeight = Math.round((meta.height * WIDTH) / meta.width);
  const crops = [[file, HEIGHT]];
  if (tallFile) crops.push([tallFile, TALL[name]]);
  for (const [target, wanted] of crops) {
    const height = Math.min(wanted, fullHeight);
    const out = await sharp(input)
      .resize({ width: WIDTH })
      .extract({ left: 0, top: 0, width: WIDTH, height })
      .webp({ quality: 82, effort: 6 })
      .toBuffer();
    await writeFile(target, out);
    console.log(`${target}: ${meta.width}×${meta.height} source, saved ${WIDTH}×${height}, ${Math.round(out.length / 1024)} KB`);
  }
}

// Runs the whole audit against a production build and writes
// audit/summary.json and audit/summary.md. Exits non-zero if any check fails.
//
//   npm run audit                  lint, type-check, build, then every check
//   npm run audit -- --skip-build  reuse the current .next build
//
// Checks, in order: lint, type-check, build, responsive (all viewports, normal and
// reduced motion), scroll (slow scroll at three sizes, normal and reduced motion),
// Lighthouse, accessibility, links, SEO, content, fallbacks, PDF.
import { spawn } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { BASE_URL, ensureServer } from './lib/server.mjs';

const skipBuild = process.argv.includes('--skip-build');
const results = [];

function run(name, command, args, env = {}) {
  return new Promise((resolve) => {
    const started = Date.now();
    console.log(`\n=== ${name} ===`);
    const child = spawn(command, args, {
      env: { ...process.env, ...env },
      shell: process.platform === 'win32' && command === 'npm',
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    let output = '';
    const onData = (chunk) => {
      output += chunk;
      process.stdout.write(chunk);
    };
    child.stdout.on('data', onData);
    child.stderr.on('data', onData);
    child.on('close', (code) => {
      const seconds = Math.round((Date.now() - started) / 1000);
      const tail = output.trim().split('\n').slice(-12).join('\n');
      results.push({ name, ok: code === 0, code, seconds, tail });
      resolve(code === 0);
    });
  });
}

const node = (script, ...args) => [process.execPath, [join('scripts', script), ...args]];

await run('Lint', 'npm', ['run', 'lint']);
await run('Type-check', 'npm', ['run', 'typecheck']);
const built = skipBuild ? true : await run('Build', 'npm', ['run', 'build']);

if (built) {
  // One production server for every check; each script finds it through AUDIT_URL.
  const stop = await ensureServer();
  const env = { AUDIT_URL: BASE_URL };
  try {
    await run('Responsive', ...node('audit-responsive.mjs'), env);
    await run('Scroll', ...node('audit-scroll.mjs'), env);
    await run('Lighthouse', ...node('audit-lighthouse.mjs'), env);
    await run('Accessibility', ...node('audit-a11y.mjs'), env);
    await run('Links', ...node('audit-links.mjs'), env);
    await run('SEO', ...node('audit-seo.mjs'), env);
    await run('Content', ...node('audit-content.mjs'), env);
    await run('Fallbacks', ...node('audit-fallbacks.mjs'), env);
    await run('One-page PDF', ...node('pdf.mjs'), env);
  } finally {
    await stop();
  }
}

const failed = results.filter((r) => !r.ok);
await mkdir('audit', { recursive: true });
await writeFile(join('audit', 'summary.json'), JSON.stringify({ at: new Date().toISOString(), results }, null, 2));
const md = [
  '# Audit summary',
  '',
  `Run ${new Date().toISOString()} against ${BASE_URL} (production build).`,
  '',
  '| Check | Result | Time |',
  '| --- | --- | --- |',
  ...results.map((r) => `| ${r.name} | ${r.ok ? 'pass' : `**fail** (exit ${r.code})`} | ${r.seconds} s |`),
  '',
  ...results.flatMap((r) => [`## ${r.name}`, '', '```', r.tail, '```', '']),
].join('\n');
await writeFile(join('audit', 'summary.md'), md);

console.log('\n=== Summary ===');
for (const r of results) console.log(`${r.ok ? 'pass' : 'FAIL'}  ${r.name} (${r.seconds} s)`);
console.log(failed.length ? `\n${failed.length} check(s) failed.` : '\nEvery check passed.');
process.exitCode = failed.length ? 1 : 0;

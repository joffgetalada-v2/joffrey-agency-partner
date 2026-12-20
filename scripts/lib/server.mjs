// Starts the production server (`next start`) for the audit scripts, unless one is
// already answering at AUDIT_URL. Run `npm run build` first.
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { join } from 'node:path';

const PORT = Number(process.env.AUDIT_PORT || 3100);
export const BASE_URL = (process.env.AUDIT_URL || `http://localhost:${PORT}`).replace(/\/$/, '');

async function isUp() {
  try {
    const response = await fetch(BASE_URL, { redirect: 'manual' });
    return response.status < 500;
  } catch {
    return false;
  }
}

export async function ensureServer() {
  if (await isUp()) return async () => {};
  if (process.env.AUDIT_URL) throw new Error(`Nothing answers at ${BASE_URL}.`);
  if (!existsSync(join(process.cwd(), '.next', 'BUILD_ID'))) {
    throw new Error('No production build found. Run `npm run build` first.');
  }

  const nextBin = join(process.cwd(), 'node_modules', 'next', 'dist', 'bin', 'next');
  const child = spawn(process.execPath, [nextBin, 'start', '-p', String(PORT)], {
    stdio: ['ignore', 'pipe', 'pipe'],
    env: { ...process.env, NODE_ENV: 'production' },
  });
  let log = '';
  child.stdout.on('data', (chunk) => (log += chunk));
  child.stderr.on('data', (chunk) => (log += chunk));

  const started = Date.now();
  while (!(await isUp())) {
    if (child.exitCode !== null) throw new Error(`next start exited early:\n${log}`);
    if (Date.now() - started > 30_000) {
      child.kill();
      throw new Error(`next start did not answer within 30 s:\n${log}`);
    }
    await new Promise((resolve) => setTimeout(resolve, 250));
  }

  return async () => {
    if (child.exitCode !== null) return;
    child.kill();
    await new Promise((resolve) => child.once('exit', resolve));
  };
}

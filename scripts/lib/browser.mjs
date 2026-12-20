// Finds an installed Chromium-based browser and launches it with Playwright.
// Playwright's own browser downloads don't support every platform (Windows on ARM),
// so the audit uses the system Chrome or Edge. Set CHROME_PATH to pick one.
import { existsSync } from 'node:fs';
import { chromium } from 'playwright';

const CANDIDATES = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
  '/usr/bin/google-chrome',
  '/usr/bin/google-chrome-stable',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
  '/usr/bin/microsoft-edge',
].filter(Boolean);

export function browserPath() {
  const found = CANDIDATES.find((candidate) => existsSync(candidate));
  if (!found) {
    throw new Error('No Chrome or Edge found. Set CHROME_PATH to a Chromium-based browser.');
  }
  return found;
}

export function launchBrowser(options = {}) {
  return chromium.launch({ executablePath: browserPath(), headless: true, ...options });
}

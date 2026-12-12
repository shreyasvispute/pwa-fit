// Records a short demo of the app as an animated GIF + small MP4.
//
// Usage (with `npm run dev` already running in another terminal):
//   npm i --no-save puppeteer-core
//   node scripts/record-demo.mjs            # uses http://localhost:5173
//   node scripts/record-demo.mjs http://localhost:4173   # custom URL
//
// Needs: Google Chrome installed, ffmpeg on PATH (brew install ffmpeg).
// Runs in a throwaway browser profile, so your own app data is not touched.

import puppeteer from 'puppeteer-core';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const URL_ARG = process.argv[2] || 'http://localhost:5173';
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const OUT_DIR = path.resolve('docs');
const WORK = fs.mkdtempSync(path.join(os.tmpdir(), 'pwa-fit-demo-'));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Demo history so the History screen isn't empty. Only lives in the temp profile.
const SEED = {
  'ppl-fit:v2': {
    sessions: [
      {
        id: '2026-12-08T07:00:00.000Z',
        dayId: 'push',
        startedAt: '2026-12-08T07:00:00.000Z',
        completedAt: '2026-12-08T07:55:00.000Z',
        sets: {}
      },
      {
        id: '2026-12-10T07:00:00.000Z',
        dayId: 'pull',
        startedAt: '2026-12-10T07:00:00.000Z',
        completedAt: '2026-12-10T07:50:00.000Z',
        sets: {}
      }
    ],
    lastWeight: {}
  }
};

// Each step: an action, then a frame is captured and held for `hold` seconds.
const frames = [];
let n = 0;
async function snap(page, hold, name) {
  const file = path.join(WORK, `f${String(n++).padStart(2, '0')}.png`);
  await page.screenshot({ path: file });
  frames.push({ file, hold });
  console.log(`  frame ${n}: ${name}`);
}

async function clickText(page, selector, text) {
  const ok = await page.evaluate(
    (sel, t) => {
      const el = [...document.querySelectorAll(sel)].find((b) => b.innerText.includes(t) || b.getAttribute('aria-label') === t);
      if (!el) return false;
      el.click();
      return true;
    },
    selector,
    text
  );
  if (!ok) throw new Error(`Could not find "${text}" (${selector})`);
}

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: 'new',
  userDataDir: path.join(WORK, 'profile'),
  args: ['--no-first-run', '--hide-scrollbars']
});

try {
  const page = await browser.newPage();
  // Phone-sized, 1x pixel density keeps the GIF small.
  await page.setViewport({ width: 390, height: 780, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  await page.evaluateOnNewDocument((seed) => {
    if (!sessionStorage.getItem('seeded')) {
      localStorage.clear();
      for (const [k, v] of Object.entries(seed)) localStorage.setItem(k, JSON.stringify(v));
      sessionStorage.setItem('seeded', '1');
    }
  }, SEED);

  await page.goto(URL_ARG, { waitUntil: 'networkidle0' });
  await sleep(1200);
  console.log('Recording…');
  await snap(page, 2.2, 'home');

  // Start a workout and log a couple of sets.
  await clickText(page, 'button', 'Push');
  await sleep(900);
  await snap(page, 1.2, 'workout start');
  for (let i = 0; i < 2; i++) {
    await page.evaluate(() => {
      const b = [...document.querySelectorAll('button')].find((x) => x.innerText.includes('Tap when finished'));
      b?.click();
    });
    await sleep(450);
  }
  await snap(page, 2.0, 'workout in progress');

  // Back home, then History.
  await page.evaluate(() => document.querySelector('button[aria-label="Close"]')?.click());
  await sleep(700);
  if (!(await page.$('button[aria-label="History"]'))) {
    await page.evaluate(() => [...document.querySelectorAll('button')].find((b) => b.innerText.includes('Finish early'))?.click());
    await sleep(500);
  }
  await page.evaluate(() => document.querySelector('button[aria-label="History"]')?.click());
  await sleep(900);
  await snap(page, 2.0, 'history');

  // Back to home and switch to the Comic theme.
  await page.evaluate(() => document.querySelector('button[aria-label="Back"]')?.click());
  await sleep(700);
  await page.evaluate(() => document.querySelector('button[aria-label^="Switch theme"]')?.click());
  await sleep(900);
  await snap(page, 2.5, 'comic theme');

  // Build the outputs.
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const list = path.join(WORK, 'frames.txt');
  fs.writeFileSync(
    list,
    frames.map((f) => `file '${f.file}'\nduration ${f.hold}`).join('\n') + `\nfile '${frames.at(-1).file}'\n`
  );
  const ff = '/opt/homebrew/bin/ffmpeg';
  const mp4 = path.join(OUT_DIR, 'demo.mp4');
  const gif = path.join(OUT_DIR, 'demo.gif');
  const palette = path.join(WORK, 'palette.png');

  execFileSync(ff, ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', list,
    '-vf', 'fps=20,format=yuv420p', '-c:v', 'libx264', '-crf', '30', '-preset', 'slow', '-movflags', '+faststart', mp4]);
  execFileSync(ff, ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', list,
    '-vf', 'fps=12,scale=390:-1:flags=lanczos,palettegen=max_colors=128', palette]);
  execFileSync(ff, ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', list, '-i', palette,
    '-lavfi', 'fps=12,scale=390:-1:flags=lanczos [x]; [x][1:v] paletteuse=dither=bayer', gif]);

  const kb = (f) => Math.round(fs.statSync(f).size / 1024);
  console.log(`\nWrote ${path.relative(process.cwd(), mp4)} (${kb(mp4)} KB)`);
  console.log(`Wrote ${path.relative(process.cwd(), gif)} (${kb(gif)} KB)`);
} finally {
  await browser.close();
  fs.rmSync(WORK, { recursive: true, force: true });
}

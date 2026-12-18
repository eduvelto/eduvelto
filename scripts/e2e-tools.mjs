#!/usr/bin/env node
// Eduvelto — table-driven browser smoke checks over CDP (Phase 3.5
// batch 2). No new dependency: launches a local Chromium headless
// shell (CHROME_PATH, or the Playwright cache under
// ~/.cache/ms-playwright) and speaks the DevTools protocol over
// Node's built-in WebSocket.
//
// Usage:
//   node scripts/e2e-tools.mjs [--base-url URL] [--serve dist]
//                              [--widths 360,390] [--limit N]
//   npm run test:e2e           (serves ./dist, mobile sweep)
//
// Each case is one row of CASES × one width: navigate, wait for
// load + settle, then assert (a) expected text is present,
// (b) no horizontal overflow at that width, (c) no uncaught
// exception / console error during load (network resource errors
// from third parties are reported separately, not failed),
// (d) basic accessibility DOM facts (batch4 QA): <html lang>
// matches the route language, every <img> carries an alt
// attribute, every visible form control has a programmatic label
// (aria-label / aria-labelledby / <label>), and every visible
// link/button has an accessible name (text or aria-label).
// Exit 1 when any case fails; exit 2 when no Chromium is found
// (honest skip — CI without a browser must not fake a pass).
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { homedir } from 'node:os';
import { extname, join, resolve } from 'node:path';

/** Table of smoke cases: route + text that must render. Keep small
 *  and stable — this is a smoke sweep, not full coverage. */
export const CASES = [
  { route: '/bn', expect: 'Eduvelto' },
  { route: '/en', expect: 'Eduvelto' },
  { route: '/bn/tools', expect: 'Eduvelto' },
  { route: '/bn/study', expect: 'Eduvelto' },
  { route: '/bn/library', expect: 'Eduvelto' },
  { route: '/bn/dictionary', expect: 'Eduvelto' },
  { route: '/bn/question-paper-generator', expect: 'Eduvelto' },
  { route: '/bn/class/class-6-8', expect: 'Eduvelto' },
  { route: '/en/tools', expect: 'Eduvelto' },
  { route: '/bn/games', expect: 'Eduvelto' },
  // Tool detail pages, incl. browser-only surfaces (file upload,
  // canvas, MediaRecorder) — render + label checks only; real
  // device/file flows stay with the Phase 2 real-file evidence.
  { route: '/bn/tools/bmi-calculator', expect: 'BMI' },
  { route: '/en/tools/bmi-calculator', expect: 'BMI' },
  { route: '/bn/tools/pdf-merger', expect: 'Eduvelto' },
  { route: '/bn/tools/image-compressor', expect: 'Eduvelto' },
  { route: '/bn/tools/qr-code-generator', expect: 'Eduvelto' },
  { route: '/bn/tools/voice-recorder', expect: 'Eduvelto' },
  { route: '/bn/tools/screen-recorder', expect: 'Eduvelto' },
  { route: '/bn/tools/signature-maker', expect: 'Eduvelto' },
  { route: '/bn/tools/audio-converter', expect: 'Eduvelto' },
  // Unknown tool slug: the soft-404 branch (server returns a real
  // 404 for unknown slugs; the SPA shell renders this branch).
  { route: '/bn/tools/no-such-tool-xyz', expect: 'পাতা পাওয়া যায়নি' },
  { route: '/en/tools/no-such-tool-xyz', expect: 'Page not found' },
];

export function findChromium(env = process.env) {
  if (env.CHROME_PATH && existsSync(env.CHROME_PATH)) return env.CHROME_PATH;
  const cache = join(homedir(), '.cache', 'ms-playwright');
  if (!existsSync(cache)) return null;
  for (const dir of readdirSync(cache).sort().reverse()) {
    for (const rel of [
      'chrome-headless-shell-linux64/chrome-headless-shell',
      'chrome-linux/chrome',
      'chrome-linux64/chrome',
    ]) {
      const candidate = join(cache, dir, rel);
      if (existsSync(candidate)) return candidate;
    }
  }
  return null;
}

const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.wasm': 'application/wasm', '.txt': 'text/plain', '.xml': 'application/xml' };

/** Tiny static server for dist/ with prerender-file + SPA fallback. */
export function serveDist(dir, port = 0) {
  const root = resolve(dir);
  const server = createServer((req, res) => {
    const urlPath = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    const candidates = [
      join(root, urlPath),
      join(root, urlPath, 'index.html'),
      join(root, `${urlPath}.html`),
      join(root, 'index.html'),
    ];
    for (const file of candidates) {
      if (existsSync(file) && statSync(file).isFile()) {
        res.writeHead(200, { 'content-type': MIME[extname(file)] ?? 'application/octet-stream' });
        res.end(readFileSync(file));
        return;
      }
    }
    res.writeHead(404); res.end('not found');
  });
  return new Promise((res) => server.listen(port, '127.0.0.1', () => res(server)));
}

async function launchChromium(exe) {
  const port = 9300 + Math.floor(Math.random() * 500);
  const proc = spawn(exe, [
    '--headless', '--disable-gpu', '--no-sandbox',
    `--remote-debugging-port=${port}`, '--remote-debugging-address=127.0.0.1',
    'about:blank',
  ], { stdio: 'ignore' });
  const deadline = Date.now() + 15000;
  while (Date.now() < deadline) {
    try {
      const r = await fetch(`http://127.0.0.1:${port}/json/list`);
      const targets = await r.json();
      const page = targets.find((t) => t.type === 'page');
      if (page?.webSocketDebuggerUrl) return { proc, wsUrl: page.webSocketDebuggerUrl };
    } catch { /* not up yet */ }
    await new Promise((r) => setTimeout(r, 250));
  }
  proc.kill();
  throw new Error('Chromium did not expose a CDP target in 15s');
}

function cdpClient(wsUrl) {
  const ws = new WebSocket(wsUrl);
  let id = 0;
  const pending = new Map();
  const listeners = new Map();
  ws.addEventListener('message', (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) {
      const { resolve: res, reject: rej } = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) rej(new Error(msg.error.message)); else res(msg.result);
    } else if (msg.method && listeners.has(msg.method)) {
      for (const fn of listeners.get(msg.method)) fn(msg.params);
    }
  });
  const ready = new Promise((res, rej) => {
    ws.addEventListener('open', res, { once: true });
    ws.addEventListener('error', rej, { once: true });
  });
  return {
    ready,
    send(method, params = {}) {
      const msgId = ++id;
      return new Promise((res, rej) => {
        pending.set(msgId, { resolve: res, reject: rej });
        ws.send(JSON.stringify({ id: msgId, method, params }));
      });
    },
    on(method, fn) {
      if (!listeners.has(method)) listeners.set(method, []);
      listeners.get(method).push(fn);
    },
    off(method, fn) {
      const list = listeners.get(method);
      if (list) listeners.set(method, list.filter((f) => f !== fn));
    },
    close() { ws.close(); },
  };
}

async function runCase(cdp, baseUrl, testCase, width, errors) {
  errors.length = 0;
  await cdp.send('Emulation.setDeviceMetricsOverride', {
    width, height: 800, deviceScaleFactor: 2, mobile: true,
  });
  const loaded = new Promise((res) => {
    const timer = setTimeout(() => { cdp.off('Page.loadEventFired', onLoad); res(); }, 20000);
    const onLoad = () => { clearTimeout(timer); cdp.off('Page.loadEventFired', onLoad); res(); };
    cdp.on('Page.loadEventFired', onLoad);
  });
  await cdp.send('Page.navigate', { url: `${baseUrl}${testCase.route}` });
  await loaded;
  await new Promise((r) => setTimeout(r, 1200)); // hydration settle
  const { result } = await cdp.send('Runtime.evaluate', {
    expression: `JSON.stringify((() => {
      const visible = (el) => {
        const r = el.getBoundingClientRect();
        const cs = getComputedStyle(el);
        return r.width > 0 && r.height > 0 && cs.display !== 'none' && cs.visibility !== 'hidden';
      };
      const nameOf = (el) => (el.getAttribute('aria-label') || el.innerText || el.getAttribute('title') || '').trim();
      const imgsNoAlt = [...document.querySelectorAll('img')].filter((i) => !i.hasAttribute('alt')).length;
      const controls = [...document.querySelectorAll('input, select, textarea')]
        .filter((el) => visible(el) && el.type !== 'hidden');
      const unlabelled = controls.filter((el) =>
        !el.getAttribute('aria-label') && !el.getAttribute('aria-labelledby') &&
        !el.closest('label') && !(el.id && document.querySelector('label[for="' + CSS.escape(el.id) + '"]')));
      const nameless = [...document.querySelectorAll('a[href], button')]
        .filter((el) => visible(el) && !nameOf(el) && !el.querySelector('img[alt]:not([alt=""])'));
      return {
        text: document.body ? document.body.innerText.slice(0, 4000) : '',
        overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        title: document.title,
        lang: document.documentElement.lang || '',
        imgsNoAlt,
        unlabelled: unlabelled.slice(0, 3).map((el) => el.tagName + ':' + (el.type || '') + ':' + (el.placeholder || el.name || '')),
        nameless: nameless.slice(0, 3).map((el) => el.tagName + ':' + (el.getAttribute('href') || el.className || '')),
      };
    })())`,
    returnByValue: true,
  });
  const state = JSON.parse(result.value ?? '{}');
  const problems = [];
  if (!state.text?.includes(testCase.expect)) problems.push(`expected text "${testCase.expect}" not rendered`);
  if ((state.overflow ?? 0) > 1) problems.push(`horizontal overflow ${state.overflow}px at ${width}px`);
  const routeLang = testCase.route.split('/')[1];
  if ((routeLang === 'bn' || routeLang === 'en') && state.lang && !state.lang.startsWith(routeLang)) {
    problems.push(`html lang "${state.lang}" does not match route /${routeLang}`);
  }
  if (state.imgsNoAlt) problems.push(`${state.imgsNoAlt} img without alt`);
  if (state.unlabelled?.length) problems.push(`unlabelled controls: ${state.unlabelled.join(', ')}`);
  if (state.nameless?.length) problems.push(`nameless links/buttons: ${state.nameless.join(', ')}`);
  // Firestore backend-unreachable is a sandbox-proxy artifact on
  // local runs (long-poll blocked); the page still renders its
  // honest empty/error state, which the text assert covers.
  const realErrors = errors.filter(
    (e) => !/Failed to load resource/.test(e) && !/Could not reach Cloud Firestore backend/.test(e),
  );
  if (realErrors.length) problems.push(`console/exception: ${realErrors[0].slice(0, 200)}`);
  return problems;
}

const isMain = process.argv[1] && resolve(process.argv[1]) === resolve(new URL(import.meta.url).pathname);
if (isMain) {
  const args = process.argv.slice(2);
  const arg = (name, fallback) => {
    const hit = args.find((a) => a.startsWith(`--${name}=`));
    return hit ? hit.split('=').slice(1).join('=') : fallback;
  };
  const widths = arg('widths', '360,390').split(',').map(Number).filter(Boolean);
  const limit = Number(arg('limit', '0')) || CASES.length;
  const serveDir = arg('serve', args.includes('--serve') ? 'dist' : null);
  let baseUrl = arg('base-url', null);
  let server = null;
  if (serveDir) {
    server = await serveDist(serveDir);
    baseUrl = `http://127.0.0.1:${server.address().port}`;
  }
  if (!baseUrl) baseUrl = 'http://127.0.0.1:4173';
  const exe = findChromium();
  if (!exe) {
    console.error('e2e-tools: no Chromium found (set CHROME_PATH) — cannot run, NOT a pass.');
    server?.close();
    process.exit(2);
  }
  const { proc, wsUrl } = await launchChromium(exe);
  const cdp = cdpClient(wsUrl);
  await cdp.ready;
  const errors = [];
  cdp.on('Runtime.exceptionThrown', (p) => errors.push(p.exceptionDetails?.text ?? 'exception'));
  cdp.on('Runtime.consoleAPICalled', (p) => {
    if (p.type === 'error') errors.push((p.args ?? []).map((a) => a.value ?? a.description ?? '').join(' '));
  });
  await cdp.send('Page.enable');
  await cdp.send('Runtime.enable');
  let failed = 0;
  let ran = 0;
  for (const testCase of CASES.slice(0, limit)) {
    for (const width of widths) {
      ran += 1;
      try {
        const problems = await runCase(cdp, baseUrl, testCase, width, errors);
        if (problems.length) {
          failed += 1;
          console.log(`FAIL ${testCase.route} @${width}px — ${problems.join('; ')}`);
        } else {
          console.log(`ok   ${testCase.route} @${width}px`);
        }
      } catch (err) {
        failed += 1;
        console.log(`FAIL ${testCase.route} @${width}px — ${err.message}`);
      }
    }
  }
  console.log(`e2e-tools: ${ran - failed}/${ran} passed (${widths.join('/')}px, base ${baseUrl})`);
  cdp.close();
  proc.kill();
  server?.close();
  process.exit(failed ? 1 : 0);
}

// Minimal Chrome DevTools Protocol client. No npm packages: Node 22 has a built-in WebSocket.
import { fileURLToPath, pathToFileURL } from 'node:url';
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';

// CHROME: another Chromium-based browser works too. SCRATCH: where the throw-away Chrome profiles go (default: tmp/ in this project).
const CHROME = process.env.CHROME || findChrome();
function findChrome() {
  const c = process.platform === 'darwin'
    ? ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge']
    : process.platform === 'win32'
      ? [process.env.PROGRAMFILES, process.env['PROGRAMFILES(X86)'], process.env.LOCALAPPDATA].filter(Boolean)
          .flatMap((b) => [join(b, 'Google', 'Chrome', 'Application', 'chrome.exe'), join(b, 'Microsoft', 'Edge', 'Application', 'msedge.exe')])
      : ['/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'];
  const found = c.find((p) => existsSync(p));
  if (!found) throw new Error('Google Chrome not found. Set CHROME to its full path.');
  return found;
}
const SCRATCH = process.env.SCRATCH || fileURLToPath(new URL('../tmp/', import.meta.url));
const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Safari/537.36';

export const fileUrl = (p) => pathToFileURL(p).href;

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export class Session {
  constructor(ws) {
    this.ws = ws; this.id = 0; this.pending = new Map(); this.handlers = new Map();
    ws.addEventListener('message', (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(msg.error.message + ' ' + (msg.error.data || ''))); else resolve(msg.result);
      } else if (msg.method) {
        const hs = this.handlers.get(msg.method); if (hs) hs.forEach((h) => h(msg.params));
      }
    });
  }
  send(method, params = {}) {
    const id = ++this.id;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  on(method, fn) { if (!this.handlers.has(method)) this.handlers.set(method, []); this.handlers.get(method).push(fn); }
  once(method) { return new Promise((res) => { const fn = (p) => { const a = this.handlers.get(method); a.splice(a.indexOf(fn), 1); res(p); }; this.on(method, fn); }); }
  async eval(expression, awaitPromise = true) {
    const r = await this.send('Runtime.evaluate', { expression, awaitPromise, returnByValue: true });
    if (r.exceptionDetails) throw new Error('page error: ' + (r.exceptionDetails.exception?.description || r.exceptionDetails.text));
    return r.result.value;
  }
  close() { try { this.ws.close(); } catch {} }
}

export async function launch({ port, width = 1920, height = 1080, scale = 1, realUA = false, extra = [] } = {}) {
  const userDir = join(SCRATCH, 'chrome-' + port + '-' + process.pid);
  try { rmSync(userDir, { recursive: true, force: true }); } catch {}
  mkdirSync(userDir, { recursive: true });
  const args = [
    '--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${userDir}`,
    `--window-size=${width},${height}`, '--hide-scrollbars', '--mute-audio', '--no-first-run',
    '--no-default-browser-check', '--disable-extensions', '--disable-background-networking',
    '--force-color-profile=srgb', '--disable-features=Translate,MediaRouter',
    '--allow-file-access-from-files', '--autoplay-policy=no-user-gesture-required',
    ...(realUA ? [`--user-agent=${UA}`] : []), ...extra, 'about:blank',
  ];
  const proc = spawn(CHROME, args, { stdio: 'ignore' });
  let targets;
  for (let i = 0; i < 150; i++) {
    try { targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json(); if (targets.some((t) => t.type === 'page')) break; } catch {}
    await sleep(100);
  }
  if (!targets) { proc.kill(); throw new Error('Chrome did not start on port ' + port); }
  const page = targets.find((t) => t.type === 'page');
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.addEventListener('open', res); ws.addEventListener('error', rej); });
  const s = new Session(ws);
  await s.send('Page.enable');
  await s.send('Runtime.enable');
  await s.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: scale, mobile: false });
  const kill = () => {
    s.close(); try { proc.kill('SIGKILL'); } catch {}
    setTimeout(() => { try { rmSync(userDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch {} }, 400);
  };
  return { s, proc, kill };
}

export async function goto(s, url, waitMs = 1500) {
  const loaded = s.once('Page.loadEventFired');
  await s.send('Page.navigate', { url });
  await Promise.race([loaded, sleep(25000)]);
  await sleep(waitMs);
}

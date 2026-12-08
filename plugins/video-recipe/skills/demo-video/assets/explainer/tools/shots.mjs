// Takes real web screenshots to show as proof in the video, and finds where given texts sit on the page
import { fileURLToPath } from 'node:url';
// (for the red highlight boxes). Reads shots.json in the project folder:
//   [ { "name": "pricing", "url": "https://example.com/pricing", "wait": 4000, "find": ["per month", "Free trial"] } ]
// Other keys: "scrollTo": "a text to bring into view", "wiggle": 3000 (move the mouse first: some sites load their scripts
// only after a real mouse move), "click": "Button text", "clickReal": "Button text" (a real mouse click), "clickTimes",
// "afterClick": 2500, "css": "extra CSS, for example to hide a pop-up".
// Usage: node tools/shots.mjs [name ...]   (no name = all)   -> assets/shots/<name>.png + assets/shots/meta.json
import { writeFileSync, readFileSync, existsSync, mkdirSync } from 'node:fs';
import { launch, goto, sleep } from './cdp.mjs';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
const OUT = ROOT + 'assets/shots/';
mkdirSync(OUT, { recursive: true });
const W = 1440, H = 900, SCALE = 2;
if (!existsSync(ROOT + 'shots.json')) { console.log('no shots.json in the project folder'); process.exit(1); }
const SHOTS = JSON.parse(readFileSync(ROOT + 'shots.json', 'utf8'));

const HELPERS = `
window.__rectOf = (text) => {
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let n; const out = [];
  while ((n = w.nextNode())) {
    const i = n.nodeValue.indexOf(text);
    if (i < 0) continue;
    const r = document.createRange(); r.setStart(n, i); r.setEnd(n, i + text.length);
    const b = r.getBoundingClientRect();
    if (b.width > 2 && b.height > 2) out.push({ x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height) });
  }
  return out;
};
window.__elWithText = (text) => {
  const all = [...document.querySelectorAll('a,button,span,div')].filter((e) => (e.textContent || '').trim() === text);
  const vis = all.filter((e) => { const b = e.getBoundingClientRect(); return b.width > 4 && b.height > 4; });
  return vis[0] || null;
};
window.__hideBanners = () => {
  const st = document.createElement('style');
  st.textContent = '#onetrust-consent-sdk,.onetrust-pc-dark-filter,[id*="cookie" i][class*="banner" i],[class*="cookie-banner" i],[class*="CookieBanner" i],#CybotCookiebotDialog,.cky-consent-container,.cc-window{display:none!important}';
  document.head.appendChild(st);
};
`;

const want = process.argv.slice(2);
const { s, kill } = await launch({ port: 9311, width: W, height: H, scale: SCALE, realUA: true });
const meta = {};
try {
  for (const shot of SHOTS) {
    if (want.length && !want.includes(shot.name)) continue;
    try {
      await goto(s, shot.url, shot.wait);
      await s.eval(HELPERS);
      await s.eval('window.__hideBanners()');
      if (shot.scrollTo) {
        await s.eval(`(() => { const r = window.__rectOf(${JSON.stringify(shot.scrollTo)})[0]; if (r) window.scrollTo(0, Math.max(0, window.scrollY + r.y - ${H} * 0.42)); })()`);
        await sleep(1200);
      }
      if (shot.wiggle) {
        for (let i = 0; i < 6; i++) { await s.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 300 + i * 40, y: 300 + i * 20 }); await sleep(120); }
        await sleep(shot.wiggle);
      }
      if (shot.click) {
        await s.eval(`(() => { const e = window.__elWithText(${JSON.stringify(shot.click)}); if (e) e.click(); return !!e; })()`);
        await sleep(shot.afterClick || 1500);
      }
      if (shot.clickReal) {
        for (let k = 0; k < (shot.clickTimes || 1); k++) {
          const r = await s.eval(`(() => { const e = window.__elWithText(${JSON.stringify(shot.clickReal)}); if (!e) return null; const b = e.getBoundingClientRect(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; })()`);
          if (!r) break;
          await s.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: r.x, y: r.y });
          await sleep(200);
          await s.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: r.x, y: r.y, button: 'left', clickCount: 1 });
          await s.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: r.x, y: r.y, button: 'left', clickCount: 1 });
          await sleep(shot.afterClick || 2500);
          const open = await s.eval(`!!document.querySelector('.modal.in, .modal.show')`);
          if (open) break;
        }
      }
      if (shot.css) { await s.eval(`(() => { const st = document.createElement('style'); st.textContent = ${JSON.stringify(shot.css)}; document.head.appendChild(st); })()`); await sleep(600); }
      const rects = {};
      for (const f of shot.find || []) rects[f] = await s.eval(`window.__rectOf(${JSON.stringify(f)})`);
      const title = await s.eval('document.title');
      const url = await s.eval('location.href');
      const { data } = await s.send('Page.captureScreenshot', { format: 'png' });
      writeFileSync(OUT + shot.name + '.png', Buffer.from(data, 'base64'));
      meta[shot.name] = { url, title, w: W, h: H, rects };
      console.log('OK  ', shot.name, '|', title.slice(0, 70), '|', Object.entries(rects).map(([k, v]) => k.slice(0, 18) + ':' + v.length).join(' '));
    } catch (e) {
      console.log('FAIL', shot.name, e.message);
    }
  }
} finally {
  // meta.json keeps, for every shot, where each "find" text is: [{x, y, w, h}] in page pixels (the page is 1440 wide).
  const all = existsSync(OUT + 'meta.json') ? JSON.parse(readFileSync(OUT + 'meta.json', 'utf8')) : {};
  writeFileSync(OUT + 'meta.json', JSON.stringify({ ...all, ...meta }, null, 1));
  kill();
}

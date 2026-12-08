// Renders still frames at given times (seconds, or sceneId, or sceneId+offset) to check the design.
import { fileURLToPath } from 'node:url';
// Usage: node tools/preview.mjs s11+3 s11+9 120.5 ...   -> tmp/prev/*.jpg and tmp/prev_sheet.jpg
import { writeFileSync, mkdirSync, readFileSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { launch, goto, fileUrl } from './cdp.mjs';
const ROOT = fileURLToPath(new URL('../', import.meta.url));
const T = JSON.parse(readFileSync(ROOT + 'timeline.json', 'utf8'));
const args = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const cols = parseInt((process.argv.find((a) => a.startsWith('--cols=')) || '--cols=3').split('=')[1], 10);
const big = process.argv.includes('--big');
const times = [];
for (const a of args) {
  const m = a.match(/^([a-z]\d+)(?:\+([\d.]+)|@([\d.]+))?$/);
  if (m) { const sc = T.scenes.find((s) => s.id === m[1]); if (!sc) { console.log('no scene', a); continue; }
    if (m[3]) times.push({ t: sc.start + (sc.end - sc.start) * parseFloat(m[3]), label: a });
    else times.push({ t: sc.start + parseFloat(m[2] || 0), label: a }); }
  else if (/^[a-z]\d+\*\d+$/.test(a)) { const [id, n] = a.split('*'); const sc = T.scenes.find((s) => s.id === id); for (let i = 0; i < +n; i++) times.push({ t: sc.start + ((sc.end - sc.start) * (i + 0.85)) / n, label: id + '#' + i }); }
  else times.push({ t: parseFloat(a), label: a });
}
const out = ROOT + 'tmp/prev/'; rmSync(out, { recursive: true, force: true }); mkdirSync(out, { recursive: true });
const { s, kill } = await launch({ port: 9340 });
try {
  const errs = [];
  s.on('Runtime.exceptionThrown', (p) => errs.push(p.exceptionDetails.exception?.description || p.exceptionDetails.text));
  s.on('Runtime.consoleAPICalled', (p) => { if (p.type === 'warning' || p.type === 'error') errs.push(p.args.map((x) => x.value).join(' ')); });
  await goto(s, fileUrl(ROOT + 'web/index.html'), 800);
  await s.eval('window.READY');
  let i = 0;
  for (const tm of times) {
    await s.eval(`window.SEEK(${tm.t})`);
    await s.eval('new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))');
    const { data } = await s.send('Page.captureScreenshot', { format: 'jpeg', quality: 88 });
    writeFileSync(`${out}${String(i++).padStart(3, '0')}.jpg`, Buffer.from(data, 'base64'));
  }
  if (errs.length) console.log('PAGE MESSAGES:\n' + [...new Set(errs)].slice(0, 12).join('\n'));
} finally { kill(); }
const n = times.length; const rows = Math.ceil(n / cols); const w = big ? 960 : 640;
execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', '1', '-i', out + '%03d.jpg', '-vf', `scale=${w}:-2,tile=${cols}x${rows}:padding=6:color=0x333333`, '-frames:v', '1', ROOT + 'tmp/prev_sheet.jpg']);
console.log('frames', n, times.map((x) => x.label + '=' + x.t.toFixed(1)).join(' '));

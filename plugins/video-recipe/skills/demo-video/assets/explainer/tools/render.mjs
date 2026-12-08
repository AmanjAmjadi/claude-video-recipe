// Renders the whole video frame by frame with several headless Chrome workers, each piping JPEG frames into ffmpeg.
import { fileURLToPath } from 'node:url';
// Usage: node tools/render.mjs [--workers=8] [--from=sec] [--to=sec] [--name=video_silent]
import { spawn, execFileSync } from 'node:child_process';
import { mkdirSync, rmSync, writeFileSync, readFileSync } from 'node:fs';
import { launch, goto, fileUrl } from './cdp.mjs';
const ROOT = fileURLToPath(new URL('../', import.meta.url));
const arg = (k, d) => { const a = process.argv.find((x) => x.startsWith('--' + k + '=')); return a ? a.split('=')[1] : d; };
const T = JSON.parse(readFileSync(ROOT + 'timeline.json', 'utf8'));
const FPS = 30, WORKERS = parseInt(arg('workers', '8'), 10), CH = 240;
const f0 = Math.round(parseFloat(arg('from', '0')) * FPS), f1 = Math.round(parseFloat(arg('to', String(T.total))) * FPS);
const name = arg('name', 'video_silent');
const segDir = ROOT + 'tmp/seg_' + name + '/'; rmSync(segDir, { recursive: true, force: true }); mkdirSync(segDir, { recursive: true });
const chunks = []; for (let a = f0, i = 0; a < f1; a += CH, i++) chunks.push({ i, a, b: Math.min(f1, a + CH) });
let next = 0, done = 0; const t0 = Date.now();
async function worker(w) {
  const { s, kill } = await launch({ port: 9400 + w });
  try {
    await goto(s, fileUrl(ROOT + 'web/index.html'), 600);
    await s.eval('window.READY');
    while (next < chunks.length) {
      const c = chunks[next++];
      const out = `${segDir}seg_${String(c.i).padStart(4, '0')}.mp4`;
      const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '17', '-pix_fmt', 'yuv420p', '-r', String(FPS), '-video_track_timescale', '15360', out], { stdio: ['pipe', 'inherit', 'inherit'] });
      const closed = new Promise((res) => ff.on('close', res));
      for (let f = c.a; f < c.b; f++) {
        await s.eval(`(window.SEEK(${(f / FPS).toFixed(5)}), new Promise(r => requestAnimationFrame(() => r(1))))`);
        const { data } = await s.send('Page.captureScreenshot', { format: 'jpeg', quality: 93, optimizeForSpeed: true });
        if (!ff.stdin.write(Buffer.from(data, 'base64'))) await new Promise((r) => ff.stdin.once('drain', r));
        done++;
      }
      ff.stdin.end(); await closed;
      if (c.i % 6 === 0) { const el = (Date.now() - t0) / 1000; console.log(`  ${done}/${f1 - f0} frames, ${(done / el).toFixed(0)} fps, ${el.toFixed(0)} s`); }
    }
  } finally { kill(); }
}
await Promise.all(Array.from({ length: Math.min(WORKERS, chunks.length) }, (_, w) => worker(w)));
writeFileSync(segDir + 'list.txt', chunks.map((c) => `file 'seg_${String(c.i).padStart(4, '0')}.mp4'`).join('\n'));
mkdirSync(ROOT + 'out', { recursive: true });
execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', segDir + 'list.txt', '-c', 'copy', '-movflags', '+faststart', `${ROOT}out/${name}.mp4`]);
rmSync(segDir, { recursive: true, force: true });
console.log(`done: out/${name}.mp4, ${f1 - f0} frames in ${((Date.now() - t0) / 1000).toFixed(0)} s`);
setTimeout(() => process.exit(0), 900);

// Works out when every scene and every spoken line starts, from the lengths of the voice clips.
import { fileURLToPath } from 'node:url';
// Usage: node tools/timeline.mjs [draft|final]
import { readFileSync, writeFileSync } from 'node:fs';
import { VIDEO } from '../script.mjs';
const set = process.argv[2] || 'draft';
const ROOT = fileURLToPath(new URL('../', import.meta.url));
const man = JSON.parse(readFileSync(`${ROOT}audio/${set}/manifest.json`, 'utf8'));
const GAP = parseFloat(process.env.GAP || '0.24'), PRE = parseFloat(process.env.PRE || '0.4'), POST = parseFloat(process.env.POST || '0.5');
let t = 0; const scenes = []; const chapters = [];
for (const ch of VIDEO.chapters) {
  const c0 = t;
  for (const sc of ch.scenes) {
    const start = t; const lines = [];
    if (sc.card) { t += sc.dur; }
    else {
      t += sc.pre ?? (scenes.length === 0 ? 0.9 : PRE);
      sc.lines.forEach((say, i) => {
        const m = man[`${sc.id}_${i + 1}`];
        if (!m) throw new Error('no clip for ' + sc.id + '_' + (i + 1));
        lines.push({ id: `${sc.id}_${i + 1}`, say, start: +(t - start).toFixed(3), dur: +m.dur.toFixed(3), file: m.file });
        t += m.dur + (i < sc.lines.length - 1 ? (sc.gap ?? GAP) : 0);
      });
      t += sc.post ?? POST;
    }
    scenes.push({ id: sc.id, chapter: ch.id, card: !!sc.card, num: sc.num, title: sc.title, start: +start.toFixed(3), end: +t.toFixed(3), lines });
  }
  chapters.push({ id: ch.id, name: ch.name, color: ch.color, start: +c0.toFixed(3), end: +t.toFixed(3) });
}
const timing = { set, title: VIDEO.title, hud: VIDEO.hud, brand: VIDEO.brand, logo: VIDEO.logo, total: +t.toFixed(3), fps: 30, scenes, chapters };
writeFileSync(ROOT + 'timeline.json', JSON.stringify(timing, null, 1));
writeFileSync(ROOT + 'web/data.js', 'window.TIMING = ' + JSON.stringify(timing) + ';\n');
const mm = (s) => Math.floor(s / 60) + ':' + String(Math.round(s % 60)).padStart(2, '0');
console.log('total', mm(t), `(${t.toFixed(1)} s)`);
for (const c of chapters) console.log(' ', c.id, mm(c.start), '-', mm(c.end), c.name);

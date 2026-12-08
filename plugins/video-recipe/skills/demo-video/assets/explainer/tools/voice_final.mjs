// Real voice.
import { fileURLToPath } from 'node:url';
//   node tools/voice_final.mjs list                  -> audio/final/lines.json (id + the text for ElevenLabs)
//   node tools/voice_final.mjs manifest [--target=700] [--max=1.15]
//        trims the silence around each audio/final/<id>.mp3, then (only if the whole voice is longer than
//        --target seconds) plays all clips a little faster, at the same pitch, never more than --max times.
import { execFileSync } from 'node:child_process';
import { writeFileSync, existsSync } from 'node:fs';
import { VIDEO, ttsText } from '../script.mjs';
const OUT = fileURLToPath(new URL('../audio/final/', import.meta.url));
const arg = (k, d) => { const a = process.argv.find((x) => x.startsWith('--' + k + '=')); return a ? a.split('=')[1] : d; };
const lines = [];
for (const ch of VIDEO.chapters) for (const sc of ch.scenes) (sc.lines || []).forEach((say, i) => lines.push({ id: `${sc.id}_${i + 1}`, text: ttsText(say) }));
const dur = (f) => parseFloat(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).toString());
const TRIM = 'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse';
if (process.argv[2] === 'list') {
  writeFileSync(OUT + 'lines.json', JSON.stringify(lines, null, 1));
  console.log(lines.length, 'lines,', lines.reduce((n, l) => n + l.text.length, 0), 'characters');
} else {
  const have = lines.filter((l) => existsSync(OUT + l.id + '.mp3')); const missing = lines.filter((l) => !existsSync(OUT + l.id + '.mp3')).map((l) => l.id);
  if (missing.length) { console.log('MISSING', missing.length, missing.join(' ')); process.exit(1); }
  let raw = 0; const d0 = {};
  for (const l of have) { execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', OUT + l.id + '.mp3', '-ar', '44100', '-ac', '1', '-af', TRIM, OUT + l.id + '.raw.wav']); d0[l.id] = dur(OUT + l.id + '.raw.wav'); raw += d0[l.id]; }
  const target = parseFloat(arg('target', '700')), max = parseFloat(arg('max', '1.15'));
  const tempo = Math.max(1, Math.min(max, raw / target));
  const man = {}; let total = 0;
  for (const l of have) {
    const wav = OUT + l.id + '.wav';
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', OUT + l.id + '.raw.wav', '-af', tempo > 1.001 ? `atempo=${tempo.toFixed(4)}` : 'anull', wav]);
    const d = dur(wav); man[l.id] = { dur: d, file: 'audio/final/' + l.id + '.wav', natural: d0[l.id] }; total += d;
  }
  writeFileSync(OUT + 'manifest.json', JSON.stringify(man, null, 1));
  console.log(`clips ${have.length}, natural speech ${raw.toFixed(0)} s, tempo ${tempo.toFixed(3)}, speech now ${total.toFixed(0)} s`);
}

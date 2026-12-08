#!/usr/bin/env node
// Writes the code-made sound effects of the explainer engine (
// assets/explainer/tools/audio.mjs) as one-shot WAV files, so any video can use
// them: whoosh, pop, tick, hit, impact. Same maths, same seed, so the same sound
// every time. Each file is written at the loudness the explainer mixes it at
// (its GAIN), mono, 44.1 kHz.
//   node tools/make-code-sounds.mjs <out-dir>
import { writeFileSync, mkdirSync } from 'node:fs';
const OUT = process.argv[2] || '.';
mkdirSync(OUT, { recursive: true });
const SR = 44100;
let seed = 1234567; const rnd = () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const noise = () => rnd() * 2 - 1;
const mk = {
  whoosh() { const n = (SR * 0.5) | 0, b = new Float32Array(n); let lp = 0, bp = 0; for (let i = 0; i < n; i++) { const t = i / n, f = 350 + 3000 * t * t, w = 2 * Math.sin(Math.PI * f / SR); const hp = noise() - lp - 0.7 * bp; bp += w * hp; lp += w * bp; b[i] = bp * Math.pow(Math.sin(Math.PI * t), 2) * 0.6; } return b; },
  pop() { const n = (SR * 0.1) | 0, b = new Float32Array(n); let ph = 0; for (let i = 0; i < n; i++) { const t = i / SR; ph += 2 * Math.PI * (520 + 5200 * t) / SR; b[i] = Math.sin(ph) * Math.exp(-t * 36) * Math.min(1, i / 60); } return b; },
  tick() { const n = (SR * 0.035) | 0, b = new Float32Array(n); for (let i = 0; i < n; i++) { const t = i / SR; b[i] = Math.sin(2 * Math.PI * 1850 * t) * Math.exp(-t * 150) * Math.min(1, i / 30); } return b; },
  hit() { const n = (SR * 0.36) | 0, b = new Float32Array(n); let ph = 0; for (let i = 0; i < n; i++) { const t = i / SR; ph += 2 * Math.PI * (115 * Math.exp(-t * 9) + 44) / SR; b[i] = Math.sin(ph) * Math.exp(-t * 10) * Math.min(1, i / 80) + noise() * Math.exp(-t * 80) * 0.18; } return b; },
  impact() { const n = (SR * 1.3) | 0, b = new Float32Array(n); let ph = 0; const ch = [220, 277.18, 329.63, 440]; for (let i = 0; i < n; i++) { const t = i / SR; ph += 2 * Math.PI * (92 * Math.exp(-t * 5) + 38) / SR; let v = Math.sin(ph) * Math.exp(-t * 4) * 0.9 * Math.min(1, i / 100) + noise() * Math.exp(-t * 26) * 0.16; for (const f of ch) v += Math.sin(2 * Math.PI * f * t) * Math.exp(-t * 2.6) * 0.07 * Math.min(1, i / 400); b[i] = v; } return b; },
};
const GAIN = { whoosh: 0.13, pop: 0.16, tick: 0.09, hit: 0.26, impact: 0.36 };
const wav = (f) => {
  const b = Buffer.alloc(44 + f.length * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + f.length * 2, 4); b.write('WAVE', 8); b.write('fmt ', 12);
  b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(SR, 24);
  b.writeUInt32LE(SR * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(f.length * 2, 40);
  for (let i = 0; i < f.length; i++) b.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(f[i] * 32767))), 44 + i * 2);
  return b;
};
for (const k of Object.keys(mk)) {
  const f = mk[k]().map((v) => v * GAIN[k]);
  writeFileSync(`${OUT}/${k}.wav`, wav(f));
  console.log(`${k}.wav  ${(f.length / SR).toFixed(2)} s`);
}

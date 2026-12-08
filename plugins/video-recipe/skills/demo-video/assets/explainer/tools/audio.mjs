// Builds the whole sound track: voice lines at their times, soft music made here, small sound effects on the motion.
import { fileURLToPath } from 'node:url';
// Usage: node tools/audio.mjs [--music=1] [--sfx=1]   -> out/audio.m4a (+ out/audio_mix.wav)
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { launch, goto, fileUrl } from './cdp.mjs';
const ROOT = fileURLToPath(new URL('../', import.meta.url));
const arg = (k, d) => { const a = process.argv.find((x) => x.startsWith('--' + k + '=')); return a ? a.split('=')[1] : d; };
const T = JSON.parse(readFileSync(ROOT + 'timeline.json', 'utf8'));
const SR = 44100, N = Math.ceil((T.total + 0.05) * SR);
const MUSIC = parseFloat(arg('music', '0')), SFX = parseFloat(arg('sfx', '1'));
let seed = 1234567; const rnd = () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const noise = () => rnd() * 2 - 1;

// ---------- voice ----------
function readWav(path) {
  let p = path;
  if (!p.endsWith('.wav')) { p = ROOT + 'tmp/conv_' + path.split(/[\\/]/).pop().replace(/\.[^.]+$/, '') + '.wav'; execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', path, '-ar', String(SR), '-ac', '1', '-c:a', 'pcm_s16le', p]); }
  const b = readFileSync(p); let o = 12;
  while (o < b.length - 8) { const id = b.toString('ascii', o, o + 4), sz = b.readUInt32LE(o + 4); if (id === 'data') { const n = Math.floor(Math.min(sz, b.length - o - 8) / 2); const f = new Float32Array(n); for (let i = 0; i < n; i++) f[i] = b.readInt16LE(o + 8 + i * 2) / 32768; return f; } o += 8 + sz + (sz % 2); }
  throw new Error('no data chunk in ' + p);
}
mkdirSync(ROOT + 'tmp', { recursive: true });
const voice = new Float32Array(N);
let vcount = 0;
// Every clip gets the same SPEECH loudness, not just the same peak, so no line jumps out louder than its neighbours.
// (With the peak rule alone the real voice clips were spread over 6 dB.) Loudness = RMS of the 50 ms pieces that hold speech.
const clips = [];
for (const sc of T.scenes) for (const ln of sc.lines) {
  const f = readWav(ROOT + ln.file); let pk = 0; for (let i = 0; i < f.length; i++) pk = Math.max(pk, Math.abs(f[i]));
  const fr = Math.round(SR * 0.05), gate = pk * 0.0217; let s = 0, n = 0;
  for (let a = 0; a + fr <= f.length; a += fr) { let q = 0; for (let i = a; i < a + fr; i++) q += f[i] * f[i]; if (Math.sqrt(q / fr) > gate) { s += q; n += fr; } }
  clips.push({ f, pk, rms: n ? Math.sqrt(s / n) : 0, off: Math.round((sc.start + ln.start) * SR) });
}
const lv = clips.filter((c) => c.pk > 0 && c.rms > 0).map((c) => c.rms * 0.82 / c.pk).sort((a, b) => a - b);
const LEVEL = lv.length ? lv[lv.length >> 1] : 0.12; // the middle clip keeps the level the peak rule gave it
let vlo = 99, vhi = -99;
for (const c of clips) {
  const g = c.pk > 0 && c.rms > 0 ? Math.min(3, LEVEL / c.rms, 0.98 / c.pk) : 1;
  if (c.rms > 0) { const db = 20 * Math.log10(c.rms * g); vlo = Math.min(vlo, db); vhi = Math.max(vhi, db); }
  for (let i = 0; i < c.f.length && c.off + i < N; i++) voice[c.off + i] += c.f[i] * g; vcount++;
}

// ---------- cues from the page ----------
let cues = [];
if (SFX > 0) {
  const { s, kill } = await launch({ port: 9390 });
  try { await goto(s, fileUrl(ROOT + 'web/index.html'), 600); await s.eval('window.READY'); cues = await s.eval('window.CUES()'); } finally { kill(); }
}
const L = new Float32Array(N), R = new Float32Array(N);
function put(buf, t, gain, pan) { const off = Math.round(t * SR); const gl = gain * Math.cos(pan * Math.PI / 2), gr = gain * Math.sin(pan * Math.PI / 2); for (let i = 0; i < buf.length && off + i < N; i++) { if (off + i < 0) continue; L[off + i] += buf[i] * gl; R[off + i] += buf[i] * gr; } }
const mk = {
  whoosh() { const n = (SR * 0.5) | 0, b = new Float32Array(n); let lp = 0, bp = 0; for (let i = 0; i < n; i++) { const t = i / n, f = 350 + 3000 * t * t, w = 2 * Math.sin(Math.PI * f / SR); const hp = noise() - lp - 0.7 * bp; bp += w * hp; lp += w * bp; b[i] = bp * Math.pow(Math.sin(Math.PI * t), 2) * 0.6; } return b; },
  pop() { const n = (SR * 0.1) | 0, b = new Float32Array(n); let ph = 0; for (let i = 0; i < n; i++) { const t = i / SR; ph += 2 * Math.PI * (520 + 5200 * t) / SR; b[i] = Math.sin(ph) * Math.exp(-t * 36) * Math.min(1, i / 60); } return b; },
  tick() { const n = (SR * 0.035) | 0, b = new Float32Array(n); for (let i = 0; i < n; i++) { const t = i / SR; b[i] = Math.sin(2 * Math.PI * 1850 * t) * Math.exp(-t * 150) * Math.min(1, i / 30); } return b; },
  hit() { const n = (SR * 0.36) | 0, b = new Float32Array(n); let ph = 0; for (let i = 0; i < n; i++) { const t = i / SR; ph += 2 * Math.PI * (115 * Math.exp(-t * 9) + 44) / SR; b[i] = Math.sin(ph) * Math.exp(-t * 10) * Math.min(1, i / 80) + noise() * Math.exp(-t * 80) * 0.18; } return b; },
  impact() { const n = (SR * 1.3) | 0, b = new Float32Array(n); let ph = 0; const ch = [220, 277.18, 329.63, 440]; for (let i = 0; i < n; i++) { const t = i / SR; ph += 2 * Math.PI * (92 * Math.exp(-t * 5) + 38) / SR; let v = Math.sin(ph) * Math.exp(-t * 4) * 0.9 * Math.min(1, i / 100) + noise() * Math.exp(-t * 26) * 0.16; for (const f of ch) v += Math.sin(2 * Math.PI * f * t) * Math.exp(-t * 2.6) * 0.07 * Math.min(1, i / 400); b[i] = v; } return b; },
};
const bank = Object.fromEntries(Object.keys(mk).map((k) => [k, mk[k]()]));
const GAIN = { whoosh: 0.13, pop: 0.16, tick: 0.09, hit: 0.26, impact: 0.36 };
cues.sort((a, b) => a.t - b.t); const lastT = {}; let used = 0;
for (const c of cues) { if (!bank[c.type]) continue; if (lastT[c.type] != null && c.t - lastT[c.type] < (c.type === 'tick' ? 0.07 : 0.1)) continue; lastT[c.type] = c.t; put(bank[c.type], c.t - (c.type === 'whoosh' ? 0.18 : 0), GAIN[c.type] * SFX, 0.42 + 0.16 * rnd()); used++; }

// ---------- music (made here: a soft pad, a light pulse, a small melody line) ----------
const ML = new Float32Array(N), MR = new Float32Array(N);
if (MUSIC > 0) {
  const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
  const chords = [[45, 52, 55, 59, 60, 64], [41, 48, 52, 55, 57, 60], [48, 55, 59, 62, 64, 67], [43, 50, 55, 57, 59, 62]];
  const BAR = 2.5, CL = 4 * BAR, E8 = BAR / 8;
  const nCh = Math.ceil(T.total / CL) + 1;
  for (let k = 0; k < nCh; k++) {
    const ch = chords[k % 4], t0 = k * CL - 1.2, t1 = k * CL + CL + 1.6; const a = Math.max(0, Math.round(t0 * SR)), b = Math.min(N, Math.round(t1 * SR));
    ch.forEach((m, j) => {
      const f = hz(m), amp = 0.03 / (1 + j * 0.25), d = 1.0026, trem = 0.14 + 0.05 * j;
      for (let i = a; i < b; i++) { const t = i / SR, u = t - t0, len = t1 - t0; const e = Math.min(1, u / 2.2) * Math.min(1, (len - u) / 2.6); const env = e * e * (3 - 2 * e) * (0.8 + 0.2 * Math.sin(2 * Math.PI * trem * t + j)); const w = 2 * Math.PI * f * t; ML[i] += (Math.sin(w) + 0.25 * Math.sin(2 * w)) * amp * env; MR[i] += (Math.sin(w * d) + 0.25 * Math.sin(2 * w * d)) * amp * env; }
    });
    // bass
    { const f = hz(ch[0] - 12 < 33 ? ch[0] : ch[0] - 12); for (let i = Math.max(0, Math.round(k * CL * SR)); i < Math.min(N, Math.round((k * CL + CL) * SR)); i++) { const u = i / SR - k * CL; const env = Math.min(1, u / 0.4) * Math.min(1, (CL - u) / 0.8); const v = Math.sin(2 * Math.PI * f * (i / SR)) * 0.05 * env; ML[i] += v; MR[i] += v; } }
    // arpeggio
    const pat = [1, 3, 2, 4, 3, 5, 4, 2];
    for (let s = 0; s < 32; s++) { const tn = k * CL + s * E8; if (tn >= T.total) break; const f = hz(ch[pat[s % 8] % ch.length] + 12); const pan = s % 2 ? 0.3 : 0.7; const vel = (s % 4 === 0 ? 1 : 0.7) * 0.034; const a2 = Math.round(tn * SR), n2 = Math.round(0.7 * SR);
      for (let i = 0; i < n2 && a2 + i < N; i++) { const u = i / SR; const v = (Math.sin(2 * Math.PI * f * u) + 0.3 * Math.sin(4 * Math.PI * f * u)) * Math.exp(-u * 5.5) * Math.min(1, i / 120) * vel; ML[a2 + i] += v * (1 - pan) * 1.4; MR[a2 + i] += v * pan * 1.4; } }
    // soft pulse on beats 1 and 3 of each bar, a light tick between
    for (let bt = 0; bt < 16; bt++) { const tn = k * CL + bt * (BAR / 4); if (tn >= T.total) break; const a2 = Math.round(tn * SR);
      if (bt % 2 === 0) { let ph = 0; const n2 = Math.round(0.22 * SR); for (let i = 0; i < n2 && a2 + i < N; i++) { const u = i / SR; ph += 2 * Math.PI * (70 * Math.exp(-u * 14) + 43) / SR; const v = Math.sin(ph) * Math.exp(-u * 15) * 0.075 * Math.min(1, i / 60); ML[a2 + i] += v; MR[a2 + i] += v; } }
      else { const n2 = Math.round(0.05 * SR); let lpz = 0; for (let i = 0; i < n2 && a2 + i < N; i++) { const u = i / SR; const x = noise(); lpz += 0.6 * (x - lpz); const v = (x - lpz) * Math.exp(-u * 90) * 0.012; ML[a2 + i] += v * 0.8; MR[a2 + i] += v * 1.2; } } }
  }
  // echo on the music for space
  const D = Math.round(0.469 * SR); for (let i = D; i < N; i++) { ML[i] += MR[i - D] * 0.22; MR[i] += ML[i - D] * 0.22; }
}

// ---------- duck the music under the voice, mix, write ----------
const win = Math.round(0.03 * SR); let acc = 0; const envv = new Float32Array(N); let e = 0;
for (let i = 0; i < N; i++) { acc += voice[i] * voice[i]; if (i >= win) acc -= voice[i - win] * voice[i - win]; const r = Math.sqrt(Math.max(0, acc) / win); const target = Math.min(1, r / 0.06); e += (target > e ? 0.0009 : 0.00007) * (target - e); envv[i] = e; }
const out = new Int16Array(N * 2); let peak = 0;
const fin = 1.4 * SR, fout = 2.6 * SR;
for (let i = 0; i < N; i++) {
  const mg = MUSIC * (1 - 0.6 * envv[i]) * Math.min(1, i / fin) * Math.min(1, (N - i) / fout) * 1.15;
  const endf = Math.min(1, (N - i) / (0.5 * SR));
  let l = (voice[i] * 0.95 + L[i] + ML[i] * mg) * endf, r = (voice[i] * 0.95 + R[i] + MR[i] * mg) * endf;
  l = Math.tanh(l * 1.05); r = Math.tanh(r * 1.05); peak = Math.max(peak, Math.abs(l), Math.abs(r));
  out[i * 2] = Math.round(l * 32000); out[i * 2 + 1] = Math.round(r * 32000);
}
const hdr = Buffer.alloc(44); hdr.write('RIFF', 0); hdr.writeUInt32LE(36 + out.byteLength, 4); hdr.write('WAVEfmt ', 8); hdr.writeUInt32LE(16, 16); hdr.writeUInt16LE(1, 20); hdr.writeUInt16LE(2, 22); hdr.writeUInt32LE(SR, 24); hdr.writeUInt32LE(SR * 4, 28); hdr.writeUInt16LE(4, 32); hdr.writeUInt16LE(16, 34); hdr.write('data', 36); hdr.writeUInt32LE(out.byteLength, 40);
mkdirSync(ROOT + 'out', { recursive: true });
writeFileSync(ROOT + 'out/audio_mix.wav', Buffer.concat([hdr, Buffer.from(out.buffer)]));
execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', ROOT + 'out/audio_mix.wav', '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11', '-ar', '48000', '-c:a', 'aac', '-b:a', '192k', ROOT + 'out/audio.m4a']);
console.log(`voice lines ${vcount} (level ${vlo.toFixed(1)} to ${vhi.toFixed(1)} dB), sound effects ${used} of ${cues.length} cues, music ${MUSIC}, peak ${peak.toFixed(2)}, length ${(N / SR).toFixed(1)} s`);
setTimeout(() => process.exit(0), 900);

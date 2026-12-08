// Draft voice from the computer, only to set the timing. The real voice replaces it later.
// macOS: the "say" command (SAY_VOICE, SAY_RATE). Windows: the built-in Windows voice through PowerShell
// (WIN_VOICE = a voice name such as "Microsoft Zira Desktop", WIN_RATE = -10..10, default 1).
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync, existsSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { VIDEO, sayText } from '../script.mjs';

const VOICE = process.env.SAY_VOICE || 'Reed (English (US))';
const RATE = process.env.SAY_RATE || '172';
const WIN = process.platform === 'win32';
const WIN_SPEAK = 'Add-Type -AssemblyName System.Speech; $s = New-Object System.Speech.Synthesis.SpeechSynthesizer; ' +
  'if ($env:WIN_VOICE) { $s.SelectVoice($env:WIN_VOICE) }; $s.Rate = [int]$env:WIN_RATE; ' +
  '$s.SetOutputToWaveFile($env:DRAFT_OUT); $s.Speak($env:DRAFT_TEXT); $s.Dispose()';
// Writes one clip and returns its file. The text goes through environment variables, so no quoting can break it.
function speak(text, base) {
  if (WIN) {
    const out = base + '_raw.wav';
    execFileSync('powershell', ['-NoProfile', '-Command', WIN_SPEAK],
      { env: { ...process.env, DRAFT_OUT: out, DRAFT_TEXT: text, WIN_RATE: process.env.WIN_RATE || '1' } });
    return out;
  }
  if (process.platform !== 'darwin') throw new Error('The draft voice needs macOS or Windows.');
  execFileSync('say', ['-v', VOICE, '-r', RATE, '-o', base + '.aiff', text]);
  return base + '.aiff';
}
const OUT = fileURLToPath(new URL('../audio/draft/', import.meta.url));
mkdirSync(OUT, { recursive: true });
const manPath = OUT + 'manifest.json';
const old = existsSync(manPath) ? JSON.parse(readFileSync(manPath, 'utf8')) : {};
const man = {};
let n = 0, made = 0, words = 0, chars = 0;
for (const ch of VIDEO.chapters) for (const sc of ch.scenes) {
  (sc.lines || []).forEach((say, i) => {
    const id = `${sc.id}_${i + 1}`;
    const text = sayText(say);
    const hash = createHash('md5').update((WIN ? 'win' + (process.env.WIN_VOICE || '') + (process.env.WIN_RATE || '1') : VOICE + RATE) + text).digest('hex').slice(0, 10);
    words += say.split(/\s+/).length; chars += say.length; n++;
    const wav = OUT + id + '.wav';
    if (!(old[id] && old[id].hash === hash && existsSync(wav))) {
      const raw = speak(text, OUT + id);
      execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', raw, '-ar', '44100', '-ac', '1', '-af', 'silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse', wav]);
      made++;
    }
    const dur = parseFloat(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', wav]).toString());
    man[id] = { hash, dur, file: 'audio/draft/' + id + '.wav' };
  });
}
writeFileSync(manPath, JSON.stringify(man, null, 1));
const total = Object.values(man).reduce((a, b) => a + b.dur, 0);
console.log(`lines ${n}, new clips ${made}, words ${words}, chars ${chars}, speech ${total.toFixed(1)} s`);

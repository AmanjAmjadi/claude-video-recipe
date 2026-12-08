// Prints the script as plain text for the user to read and approve, with its size:
// words, a length estimate, and the characters the real voice will be charged for.
// Usage: node tools/script_txt.mjs > SCRIPT.txt
import { VIDEO, ttsText } from '../script.mjs';
let words = 0, chars = 0, lines = 0, cards = 0;
const out = [VIDEO.title, ''];
VIDEO.chapters.forEach((ch, i) => {
  out.push(`${i === 0 ? 'OPENING' : 'CHAPTER ' + i}: ${ch.name}`);
  for (const sc of ch.scenes) {
    if (sc.card) { cards++; continue; }
    out.push(`  [${sc.id}]`);
    for (const say of sc.lines) { out.push('  ' + say); words += say.split(/\s+/).length; chars += ttsText(say).length; lines++; }
  }
  out.push('');
});
// 142 words a minute is what the first video of this kind came to, pauses and chapter cards included.
const min = words / 142;
out.push(`${lines} lines, ${words} words, about ${Math.floor(min)} min ${String(Math.round((min % 1) * 60)).padStart(2, '0')} s.`);
out.push(`Real voice: ${chars} characters (on ElevenLabs eleven_v4 that is about ${chars} credits).`);
console.log(out.join('\n'));

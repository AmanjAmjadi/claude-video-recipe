# Sound effects (no music)

Small sound effects for every video: demos and explainers. Use these before making or paying for anything new.
**No music:** videos are carried by the voice, small sounds and motion. There is no music file here on purpose.

## `ready/`: use these

Mono WAV, one sound per file, already cut, faded and set to the loudness it plays at in a video (the voice sits at
−17 LUFS and peaks at −1.5 dBFS; these stay well under it). Lay them in as they are; do not raise them.

| File | Length | Peak (dB) | Use it for | Made with |
|---|---|---|---|---|
| `tap.wav` | 0.05 s | −20 | a button is tapped, a field is clicked, a row of a list arrives | one key press cut from the ElevenLabs typing take |
| `page.wav` | 0.52 s | −24 | a new page slides in | ElevenLabs sound effect |
| `swoosh.wav` | 0.52 s | −27 | a card, a list or a drawing arrives beside the screen (a softer page) | the page take, quieter |
| `done.wav` | 1.20 s | −20 | a result is confirmed: a tick lands, a check passes | ElevenLabs sound effect |
| `typing.wav` | 1.44 s | −26 | letters appear in a field (cut it to the typing's length, fade the end) | ElevenLabs sound effect |
| `beep.wav` | 0.14 s | −19 | the handheld beeps: a tag or barcode is read | a 2.6 kHz tone drawn by ffmpeg |
| `whoosh.wav` | 0.50 s | −26 | a big element flies in, a scene change | drawn by code |
| `pop.wav` | 0.10 s | −16 | a badge, a number or a chip pops up | drawn by code |
| `tick.wav` | 0.03 s | −22 | a counter ticks, small repeated steps | drawn by code |
| `hit.wav` | 0.36 s | −11 | a heavy statement lands (use rarely) | drawn by code |
| `impact.wav` | 1.30 s | −8 | the one big moment of an explainer (too loud for a how-to: lower it) | drawn by code |

`listen-all.mp3` plays the eleven in this order, 0.8 s apart, 12 dB louder so they can be heard alone.

How a video uses them: one sound per event, never a bed. A tap on every tap, a page on every page slide, a swoosh
when a helper arrives, a done when a result is confirmed, a beep where the handheld beeps. With these levels the voice
stays clear and the sounds are noticed only when they are missing.

Lay one in with ffmpeg: add it as an input and delay it to its moment, e.g.
`-i ready/tap.wav` … `[3:a]adelay=12400:all=1[t1]`, then `amix` it with the voice (`normalize=0`).

## `takes/`: the originals

The ElevenLabs takes the ready sounds were cut from, each with the prompt it was made from (`.txt`). To make a
similar sound in your own ElevenLabs account, use the same prompt with `eleven_text_to_sound_v3` (a few credits).

## `tools/make-code-sounds.mjs`

Writes whoosh, pop, tick, hit and impact again from code (same seed, same sound): `node tools/make-code-sounds.mjs ready`.
The explainer's `tools/audio.mjs` draws the same sounds itself.

## Rules

- **Free before paid.** Look here first, then cut from a take here, then draw it in code or with ffmpeg. Only when none
  of that works, make a new one on ElevenLabs, and tell the user the cost first.
- **Add every new sound here**, in `ready/` at its video level, with a row in the table above, and its original in
  `takes/` with its prompt.
- **Where they come from:** tap, page, swoosh, done and typing were made with ElevenLabs sound effects; beep, whoosh,
  pop, tick, hit and impact are drawn by code or ffmpeg.

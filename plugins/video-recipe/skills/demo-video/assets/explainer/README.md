# Explainer video: starter project

A small working video (about 40 seconds) drawn by code. Copy this whole folder to where the new video will live,
then change `script.mjs` (the words) and `web/scenes.js` (the pictures). The full method is in the skill's
`references/explainer.md`.

Needs: Node 22 or newer, Google Chrome (or Edge), `ffmpeg`, and bash (on Windows: Git Bash, which comes with Git). The free draft
voice is macOS `say` or, on Windows, the built-in Windows voice.

```bash
bash tools/build_draft.sh "My video - DRAFT"
```

Look at single frames without rendering everything (writes `tmp/prev_sheet.jpg`):

```bash
node tools/preview.mjs s11+3 s12@0.7 --cols=3
```

`s11+3` is 3 seconds into scene s11. `s12@0.7` is 70% through scene s12. Run `node tools/timeline.mjs draft` first if
the script changed.

With the real voice clips in `audio/final/` (one `<line id>.mp3` per line, ids as `node tools/voice_final.mjs list` prints
them into `audio/final/lines.json`):

```bash
bash tools/build_final.sh "My video"
```

| File | What it is |
|---|---|
| `script.mjs` | every spoken line, by chapter and scene; also the brand name and how words are spelled for the voice |
| `web/scenes.js` | one block per scene: what is on screen and when it moves |
| `web/engine.js`, `web/lib.js`, `web/style.css` | the engine, the helpers (icons, browser frame, phone frame) and the look |
| `tools/build_draft.sh`, `tools/build_final.sh` | the whole build with the computer voice / with the real voice |
| `tools/preview.mjs`, `tools/render.mjs`, `tools/audio.mjs`, `tools/timeline.mjs` | the steps the builds run |
| `tools/shots.mjs` | real web screenshots for proof (reads `shots.json`) |
| `tools/voice_dl.py`, `tools/voice_final.mjs` | save and prepare the real voice clips |
| `tools/voice_check.py`, `tools/sync_check.py` | check the words and the timing of the voice without listening |

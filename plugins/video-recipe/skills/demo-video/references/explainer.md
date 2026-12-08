# Explainer video: drawn by code, no recording

A video that explains something (a report, research, a plan, a strategy, a proposal) with charts, numbers,
timelines, real screenshots and motion, in the user's voice, with captions and chapters. Nothing is recorded:
every frame is drawn by a web page and joined by ffmpeg. The first one made this way was a 12 minute 30 second
briefing for the user's boss (2026-11-26); the user called it "really perfect" and asked for the method to be kept here.

Contents: 1. When to use it · 2. What made the first one work · 3. Work order · 4. The starter project ·
5. Writing scenes · 6. Checking without eyes and ears · 7. The real voice · 8. Handing it over · 9. Things that went wrong

## 1. When to use it

Use it when the viewer must understand and decide, and would not read the document: "turn this report into a video",
"explain this to my boss", "a video with charts and motion". Use the recorded demo (the rest of SKILL.md) when the
point is to show an app really doing something. The two mix well: app screenshots and web screenshots fit into an
explainer as still pictures with a camera move.

The house rules of SKILL.md that also hold here: always a voice (2), talk to the viewer as "you", never by name (6), narration words (7), script first and the user's OK before credits (8), and explain the scenario: say
when and why something happens, with the numbers that cause it, not only what is on screen (10). The rules about the
panel, captions per step and the enlarged fix are for task and bug videos only. House rule 11 (generic: demo
account, made-up names, no colleague named) holds here too.

## 2. What made the first one work

The user's brief was: say every line of the report, "don't miss any line"; lots of motion, charts and bars, "show
everything with visuals"; the viewer must not get bored; the plan must be obvious and the work explained in detail;
no income promises on screen. What delivered that:

1. **The script carries every point of the source.** Go through the source text line by line and tick each point off.
   One idea per spoken line, one or two short sentences. The first video had 108 lines, 1,782 words, about 143 words a
   minute with pauses and chapter cards. Length follows content: twelve minutes was fine because nothing was padding.
2. **Every line has its own event on screen.** Something appears, counts up, grows, gets a ring or gets struck out at
   the moment it is said. A scene is never a slide that is read aloud. This is why all motion is tied to line times
   (section 5): it stays true when the voice changes.
3. **Evidence is real and dated.** The actual email, real web pages screenshotted that day with the exact words
   boxed in red, real ChatGPT answers with the date and "not signed in". A number shows where it comes from
   ("database, Nov 8").
4. **Honesty is visible.** One early scene lists what was checked and what could not be seen. Anything that is a
   reading and not a fact carries a tag ("MY READING · NOT PROVEN"). This made the strong claims believable.
5. **A shape a decision-maker can follow:** the trigger (the event that started it) → the question → the short answer
   first → the evidence, chapter by chapter → the plan as numbered actions grouped by time → a month-by-month
   timeline → what changes (before → after, things one can check, no money promises) → "what I need from you"
   as specific asks → one closing line. Chapter cards (1.6 s) between chapters, the chapter number and name always
   in the corner, a progress bar with a tick per chapter.
6. **Captions are always on,** burned in, the spoken words lighting up. They carry the meaning when the voice has an
   accent or the sound is off.
7. **First person, plain words, to the viewer as "you"** ("Yesterday you forwarded us an email…"), never by name
   (house rule 11). It is the user speaking, so it is written as the user, never about them.
8. **Leave out what the user said to leave out,** and anything that was a note for the user only.

## 3. Work order

The source folder holds the user's material, so keep it somewhere private and lasting: a git-ignored folder of the
project (`git check-ignore -v <folder>` must print a rule) or `~/Movies/demo-videos/<name>-src/` (Windows: `~/Videos/demo-videos/<name>-src/`). Not the scratchpad
(it can be emptied overnight), and never inside this skill.

1. **Viewer and source.** Who watches, and which text holds the content. Read the source fully.
2. **Start the project:** `cp -R "<skill dir>/assets/explainer" "<private folder>/video"`.
3. **Collect evidence** into `assets/`: web screenshots with `tools/shots.mjs`, the user's own pictures, app
   screenshots (`assets/app/`). Check a claim in a real browser before it goes on screen: a research note once said
   "these buttons go nowhere" and they opened forms.
4. **Write `script.mjs`** (chapters → scenes → lines). `node tools/script_txt.mjs > SCRIPT.txt` gives the text to
   read, its length and the voice cost.
5. **Build the scenes on the free draft voice.** `node tools/voice_draft.mjs && node tools/timeline.mjs draft`, then
   scene by scene: write it in `web/scenes.js`, look at it (`node tools/preview.mjs 's11*5'`), fix it.
6. **Full draft:** `bash tools/build_draft.sh "Name - DRAFT"`. Look at a contact sheet of it (section 6).
7. **Ask for the OK.** Send the draft and `SCRIPT.txt`, say what the real voice will cost, and wait. Offer the choice
   of the user's own cloned voice; the first time the user chose their own.
8. **Real voice** (section 7): make the clips, check their words, remake only the wrong lines.
9. **Final build:** `bash tools/build_final.sh "Name"`, then the checks of section 6 on the finished file.
10. **Hand over** (section 8).

Time and cost of the first one, for planning: render 22,500 frames in 3 minutes (8 Chrome workers, about 135 frames
a second); 10,280 ElevenLabs credits (about 2 dollars); final file 140 MB at 1080p.

## 4. The starter project

`assets/explainer/` is a working 50-second video. Its `README.md` lists every file. The parts:

- `script.mjs`: the words. Also `title`, `hud` (the line top right during the opening), `brand` (top left), optional
  `logo`, a `color` per chapter, and `ttsText()` / `sayText()`: how words are spelled for the real and the draft voice.
- `web/scenes.js`: one block per scene id. `web/lib.js`: icons (`I('name')`), the browser frame, the phone frame, the
  chapter card. `web/style.css`: the look (sizes `h0`…`h4`, `p`, `s`; `card`, `chip`, `tag`, `num`, `bar`, `stamp`…).
- `tools/timeline.mjs` turns clip lengths into `timeline.json` and `web/data.js`. `tools/preview.mjs` draws single
  frames. `tools/render.mjs` draws them all. `tools/audio.mjs` places the voice and the small sounds. It can
  also make soft music, but it is off by default: no music under a video (sounds and motion carry it).

Needs Node 22+, Google Chrome, ffmpeg. No npm packages: `tools/cdp.mjs` talks to headless Chrome directly.

## 5. Writing scenes

The stage is 1920 × 1080. Keep content between y ≈ 110 and y ≈ 880: above is the brand and chapter line, below are the
caption and the progress bar. A scene is `S.s11 = { enter, html, update }`: `html()` returns the scene's HTML,
`enter` is how the scene arrives (`rise`, `zoom` or `slide`).

Motion is written as attributes, and every time is tied to a spoken line:

| Time | Means |
|---|---|
| `L2` / `L2e` | when line 2 starts / ends |
| `L2@0.4` | 40% through line 2 |
| `L2+0.3`, `L2e-0.2` | shifted by seconds |
| `s`, `e` | scene start, scene end |

| Attribute | Does |
|---|---|
| `data-in="up L2 0.5"` | comes in: type, when, seconds. Types: fade up down left right bigleft bigright bigup pop zoom grow blur stamp slam flip wipe wipeup |
| `data-out="fade L3-0.2 0.3"` | leaves: fade up down left right shrink |
| `data-em="pulse L2@0.5"` | a nudge: pulse, shake, nod |
| `data-count="95 L1 1.0"` | counts up to 95 (`data-pre`, `data-suf` add text around it) |
| `data-grow="width 60% L1 0.8"` | grows a CSS value (bars) |
| `data-draw="L1 1.5"` | draws an SVG path |
| `data-type="L2 1.2"` | types the text |
| `data-focus="L2 L3"` | white ring while line 2 is spoken, dimmed after. A line number past the last line means "until the end" |
| `data-stagger="pop L2 0.1 0.3"` | on a parent: children come in one after another |
| `data-cls="struck L2e"` | adds a CSS class from that time on |
| `data-sfx="pop"` | a small sound with it: whoosh, pop, tick, hit, impact |
| `data-base="rotate(-1deg)"` | a resting transform (the engine owns `transform` while it animates) |

Patterns that worked: a row of cards with the ring moving from line to line; a big number that counts up next to
its label; bars that grow as their names are said; "do not do this" text struck through in red; a stamp
("CANCELLED", "NAMED FIRST"); a browser frame over a real screenshot with a camera move to the boxed words:

```js
S.s31 = { html: () => window.BROWSER({ id: 'b31', shot: 'pricing.png', x: 210, y: 118, w: 1500, h: 690, url: 'example.com/pricing',
    attr: 'data-in="zoom L1 0.6"', hl: [{ r: [424, 478, 716, 42], attr: 'data-in="fade L1@0.4 0.3"' }] }),
  update: (el, t, sc) => window.CAM(el.querySelector('#b31 .view'), t,
    [{ t: 0, z: 1 }, { t: window.REF(sc, 'L1@0.5'), c: [780, 500], z: 1.7, d: 0.8 }]) };
```

`r` is the text's `[x, y, width, height]` on the 1440-px-wide page; `tools/shots.mjs` writes it to
`assets/shots/meta.json` for every text named under `find` in `shots.json`. `update(el, t, sc)` runs on every frame
(`t` = seconds since the scene began): use it for what the attributes cannot do.

Layout habits that saved rework: equal tiles need `flex:1 1 0;min-width:0`; a panel laid over other content needs a
nearly solid background (`rgba(…,.95)`) or the text under it shows through; hide things with opacity, never with
`visibility` (a child with its own animation stays visible under a hidden parent).

## 6. Checking without eyes and ears

Look at pictures; never trust that a scene "should" be right.

```bash
node tools/preview.mjs s11+3 s12@0.7 's21*5' --cols=3      # then Read tmp/prev_sheet.jpg
```

`s11+3` = 3 s into the scene, `s12@0.7` = 70% through, `'s21*5'` = five frames across it (quote it: zsh reads `*`
as a file pattern). `--big` gives larger tiles. Page errors print as "PAGE MESSAGES". After a build, make a contact
sheet of the real file and look at every sheet:

```bash
ffmpeg -v error -y -i "out/NAME.mp4" -vf "fps=1/5,scale=640:-2,tile=6x5:padding=6" -q:v 4 tmp/sheet_%02d.jpg
```

Sound cannot be heard, so it is measured. Say plainly in the hand-over that you could not listen.

- **Words of each clip:** `python tools/voice_check.py` turns every clip back into text with an offline
  speech-to-text and lists the lines that differ from the script. It needs a Python with `faster_whisper` and a
  cached model. Your memory notes may already name one; otherwise
  `find ~/dev ~/.cache/uv ~/.venv -maxdepth 9 -type d -name faster_whisper 2>/dev/null` finds it, and
  `~/.cache/huggingface/hub` shows which models are cached. Ask before installing anything. Run it from the
  project folder with `HF_HUB_OFFLINE=1`, so nothing is downloaded. Names it cannot know (the company, people) come back misspelled, numbers come back as
  digits: that is not an error. A real word that two models both hear wrong is wrong for a listener too. It found two
  wrong lines in 108 the first time.
- **Timing in the finished file:** `python tools/sync_check.py "out/NAME.mp4"`. Speech-to-text often places the first
  word of a line too early, so a few lines "0.5 to 1 s early" are its mistake, not the video's.
- **Level and pauses:** `tools/audio.mjs` prints the spread of the voice level (it makes every line equally loud:
  with peak levels alone, short lines came out up to 4 dB louder). `ffmpeg -i out/NAME.mp4 -af ebur128 -f null -`
  should show about −16 LUFS. `python3 "<skill dir>/scripts/demo.py" check "out/NAME.mp4"` reports
  silent or dead stretches (the final build runs it for you).

## 7. The real voice

Read section 2 of SKILL.md first (voice id from `creative_list_voices`, `eleven_v4`, `generations_count: 1`, never
re-send a call). For a hundred lines, do not use one speech call per line (it draws a player in the chat for each):

1. `node tools/voice_final.mjs list` writes `audio/final/lines.json`: each line's id and the exact text to speak.
2. One `creative_add_flow_node` per line (free): `node_type: "tts"`, `model_id: "eleven_v4"`, the `voice_id`, the
   text as `prompt`, the line id as `label`, the same `flow_id` after the first call. A subagent can do this part.
3. `creative_run_flow_nodes` with at most 20 node ids, `estimate_only: true` first, then for real. **One call at a
   time:** five calls at once were refused with "too many generations queued" (refused nodes are not charged; see
   which ran with `creative_get_flow`).
4. `creative_get_flow_run_status` gives each clip's `content_url`. Save them with `tools/voice_dl.py` (one
   `<line id> <link>` per line on standard input).
5. `python tools/voice_check.py`. To remake a line: move its old clip to `audio/final/old/`, fix the text in
   `script.mjs` if the spelling was the cause, make one new clip, check it again. A line costs about 100 credits.

What to expect: a cloned voice speaks about a quarter slower than the draft voice and `eleven_v4` has no speed setting,
so the final is longer than the draft. `TARGET=<seconds of speech> MAXTEMPO=1.08 bash tools/build_final.sh "Name"`
plays the voice a little faster at the same pitch; at 1.08 the word check found no loss. The pause between lines
(`GAP`, 0.40 s) matches the voice's own pause between sentences; shorter sounds like a cut.

Acronyms are said as letters, written as IPA letter sounds in `ttsText()`. RFID, SKU and EPC are proven. Check any
new one with the word check: "SEO" written that way came out as "S-I-O", while plain `SEO` was spoken right.
A phrase that can be misheard gets reworded: "even to free months" was heard as "three months"; "months for free" was not.

## 8. Handing it over

- Name the file for what it says. The build copies it to `~/Movies/demo-videos/` (Windows: `~/Videos/demo-videos/`; `VIDEO_DIR` overrides). Pass `DEMO_PY="<skill dir>/scripts/demo.py"` and the build also runs the check.
- Send the file, then say: its length, the chapter times (the timeline prints them), what the voice cost, which lines
  were remade or reworded, that you could not listen, and which times to listen to first.
- Ask where it should go. Such a video often names customers or people; a shared Loom account or folder shows it to
  everyone who uses that account, so say so before uploading.
- The Chrome upload tool takes files up to 10 MB per call, and it needs the Claude extension connected. A video of
  this kind is usually far larger: then the user drags the file into Loom themselves, so give them the path.

## 9. Things that went wrong (and the fix)

| Problem | Fix |
|---|---|
| A scene file loaded before the engine called `REF` at load time | call `window.REF(sc, …)` inside `update`, not at the top of the file |
| Headlines stayed tilted after a `stamp` entrance | `stamp` keeps its tilt on purpose; use `slam` for text that must end straight |
| A card dimmed although it was the last one | `data-focus="L3 L4"` with no line 4 now means "until the end" |
| Cards or labels overflowed the frame | look at the preview sheet for every scene; set heights and `min-width:0` |
| A site showed nothing useful to headless Chrome until a real mouse move | `"wiggle"` and `"clickReal"` in `shots.json` |
| `rm tmp/x_*` stopped a whole command chain in zsh ("no matches found") | quote patterns, or run clean-ups as their own command |
| The draft was a minute and a half longer than wanted | tighten the script first, then the gaps; never speed the voice beyond about 8% |
| The final voice said a word wrong and nobody could have heard it before delivery | the word check of section 6, before the render |
| The music could not come from ElevenLabs (the connector had speech only) | `tools/audio.mjs` makes simple music; mix a real track over it if the user gives one |

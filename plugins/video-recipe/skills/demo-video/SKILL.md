---
name: demo-video
description: Make a narrated video on this computer (macOS or Windows), in the user's own cloned voice (ElevenLabs) or a system voice. Two kinds. (1) A recorded demo — a phone/handheld screen (Android via scrcpy) and/or a desktop window (browser, web panel, any app) side by side, cut so it never drags, for a bug fix, a feature, a bug, a walkthrough or "proof it works"; for a task or bug video the web panel's data is shown next to the handheld (house rules inside). (2) An explainer or briefing video with no recording — charts, numbers, timelines, real screenshots and motion drawn from code, with captions and chapters, to explain a report, research, a plan or a proposal to a boss, a client or a team. Use this whenever the user wants a video, even if they only say "record a video", "make a demo", "show the team it works", "video for Loom", "turn this report into a video", "explain this to my boss in a video", "motion graphics" or "an explainer". Also re-cuts a demo video that feels slow.
---

# Narrated demo video

You record the screens yourself while you drive the app, put the user's voice on top, cut it so it
moves, check it, and share it only where the user says. The user does not touch the computer meanwhile.

The finished video should feel **brisk but easy to follow**: the voice is talking most of the
time, nothing sits still for more than about three seconds, and everything plays at **normal
speed**. Make it brisk by **cutting** waits and navigation out, never by fast-forwarding.

## Two kinds of video — pick first

- **A recorded demo** shows an app really doing something: a fix, a feature, a bug. Everything below is about this kind.
- **An explainer video** explains something to a viewer who will not read the document: a report, research, a
  plan, a proposal. Nothing is recorded; charts, numbers, real screenshots and motion are drawn from code, with
  captions and chapters. **Read `references/explainer.md` first and start from the working project in
  `assets/explainer/`.** From this file it keeps house rules 2, 6, 7, 8, 10 and 11, section 2 (the voice) and
  section 8 (sharing); the recording steps do not apply.

If the request could be either ("make a video about the new report screen"), ask which one before starting.

## House rules for task and bug videos — read these first

These come from real feedback on earlier videos. Every rule here was a rejected or criticised
video. Follow all of them for any video about a task, a bug or a fix.

1. **Show the panel next to the handheld. Always, when the data can be shown.** A task or bug
   video must prove the change with the server's own data, not only with the app screen. Put
   the web panel (or whatever system holds the data) on the right of the handheld, in the same
   frame. Show:
   - the **setting** that turns the behaviour on, and its value. Show it on screen before the
     take, and again if it changes during the take;
   - the **record** the action creates or changes: the transfer, the upload, the log row, the
     inventory. Refresh it after the action and **highlight the changed row**.

   A phone-only video is allowed only when no panel page shows the data. Then say so to the
   user, with the reason, **before** recording. Do not quietly copy the layout of an earlier
   phone-only video. (2026-11-10: a phone-only video was redone because the panel
   was missing.)
2. **Always a voice.** A video without narration is rejected. Every task or bug video goes
   through this skill, never as a raw screen recording.
3. **Normal speed, never fast-forward.** Run `tighten --max-speed 1`. Long waits and navigation
   are **cut out of the source** (trim + concat), and the line offsets are shifted to match. A
   still screen of up to about 3 s is fine. Two videos were rejected as "too fast, I can't
   understand the changes" when silent parts were sped up.
4. **One caption per step.** Each step gets a caption card on screen: "STEP n OF N · THE FIX",
   a short heading, and one plain sentence **that names the condition and the result**, in the
   product's own words ("The override would remove 710 of 727 assets, 97.7 %, over the 10 %
   limit: refused, nothing saved."). In the handheld + panel layout, add a header card at the top
   (task key and what it shows, plus "Left: … · Right: …") and a step card under the panel.
5. **Enlarge the fix.** While the changed part of the screen is showing, overlay an enlarged
   crop of it with a thin border, so it can be read on a laptop. Check the crop on a real
   frame: nothing may be cut at any edge.
6. **Who it is for.** Every video must be fit to send to a customer as it is (rule 11), even
   when it is made for one task. Talk to the viewer as "you", never by name. Tone: friendly,
   plain and professional, like a colleague at work. No "Hey X!" opening, no exclamation-mark
   greetings, no audio tags like `[warmly]`.
7. **Narration words.**
   - One line per step, spoken while it happens.
   - Numbers that explain the scenario belong in the lines (rule 10). A number fixed before the
     take (a setting, the stock the panel shows) goes into the script as it is. A number that
     changes from take to take (how many tags were read, how many assets an override would
     remove) is a placeholder in the script you show (`{scanned}`, `{removed}`): fill it from the
     recording before you make that line's voice. Never guess it.
   - Acronyms are said as letters, smoothly. On `eleven_v4`, write them in IPA: SKU →
     `/ˌɛs keɪ ˈjuː/`, EPC → `/ˌiː piː ˈsiː/`, RFID → `/ˌɑːr ɛf aɪ ˈdiː/`. Never write
     spaced letters ("S K U"), and never let it be read as a word ("skew").
8. **Script first.** Show the user the lines **and the panel pages you will record** before
   spending credits, and wait for their OK.
9. **Test data only.** Record on a demo or test tenant, never on a live customer's tenant. Tell
   the user what the take created (for example "one real transfer on the demo"). Put any
   setting you changed for the take back afterwards, and check it after a reload.
10. **Explain the scenario, not only the screen.** From the video alone, a viewer who never read
    the task must be able to say **when** the behaviour happens and **why**. Showing each page is
    not enough.
    - **Open with the rule** (one line, and a card while it is spoken): what the feature protects
      against, and *every* condition that triggers it: the setting and its value, what the worker
      does, the threshold. Read the conditions from the real source (the code, the panel's own
      help text, the task), never from memory.
    - **Before each result, say the situation that causes it**: what the panel shows before the
      action (the location's stock, the setting), what the worker does, and the number that
      crosses the rule. Show those "before" numbers on the panel too, not only the result.
    - Good: "002 has 727 assets in stock. I scan only the 17 on my desk and tick Override Entire
      Cloud Quantities, so the cloud would lose 710 of them: 97.7 %, far over the 10 % limit.
      With enforcement the upload is refused and nothing is saved." Bad: "The red page shows the
      value card."
    - (2026-11-26: a video showed every result page, but the viewer could not tell
      when or why a worker is blocked from uploading.)
11. **Generic: ready to send to any customer.** A video may be sent to customers, opened from a
    help icon next to a setting, or posted online, so nothing in it may belong to one person or
    one customer.
    - **A demo account only:** ABC Co. Warehouse Demo, Shopify Demo, or any other demo or test
      account. Never a live customer's account (rule 9).
    - **No real names, on screen or in the voice:** no developer, no colleague, no customer. The
      signed-in user's name on the handheld and in the panel must be a made-up one, like "Adam
      Smith". If the only account at hand shows a real name, say so before recording and ask;
      never rename an account without asking.
    - **No internal talk:** the narration does not name a colleague or talk
      about who asked for the change. It explains what the feature does for the worker.
    - Before the real take, look at a test frame for names: the title bar, the drawer, the
      panel's header and any list of users.
    - (2026-12-08, from the team lead: "make your videos a thousand percent generic", for every developer's
      videos, so they can become a video library for customers.)

Scripts live in `scripts/` next to this file. Claude Code shows this skill's base directory when the skill
loads; below it is written `<skill dir>`. On Windows, read "On Windows" at the end before you start.

| Script | What it does |
|---|---|
| `rec_window.py` | records ONE window until a stop file appears (macOS: ScreenCaptureKit through `rec_window.swift`; Windows: ffmpeg) |
| `card.py` | draws the title card or one rounded caption box (header card, step card) as a transparent 1920×1080 PNG, through headless Chrome |
| `take_lib.sh` + `find_node.py` | zsh / bash helpers for a scripted phone take: cues, taps by label, waits, update-pop-up guard |
| `demo.py compose` | builds the 1920×1080 side-by-side video with title and voice lines |
| `demo.py changes` | lists the moments the picture changes (to sync the recordings) |
| `demo.py tighten` | cuts still + silent parts (use `--max-speed 1`: never fast-forward) |
| `demo.py check` | reports slow parts of any video (silent stretches, dead stretches) |

**Sound effects:** `assets/sounds/` holds 11 small sounds ready to lay in (tap, page, swoosh, done, typing, beep,
whoosh, pop, tick, hit, impact); its `README.md` says which sound goes with which event. One sound per event, never
music.

Needs: `ffmpeg`/`ffprobe`, `scrcpy` + `adb` for a phone, Python 3, Google Chrome (or Edge) for the cards,
and on macOS the Xcode command-line tools (`swift`) for window recording. No Python packages. Work in the
session scratchpad; only the final video goes to the user.

The explainer kind has its own tools inside `assets/explainer/tools/` (they need Node 22+ and Google
Chrome); `references/explainer.md` explains them.

## 1. Agree the story and the script first

**Start with the scenario (house rule 10).** Before any step line, write two or three plain
sentences that a stranger could follow: what the feature protects against, every condition that
triggers it, and what each step will prove. Check each condition in the real source first (code,
panel help text, task). If you cannot say when and why it happens, you are not ready to record.

Then write the narration as a few short lines — **one line per thing that happens on screen** —
and show the scenario and the lines to the user. Wait for their OK: a cloned voice costs credits,
and they may want different words.

Good lines:
- Short: one or two sentences, about 4–9 seconds spoken. Long lines over a still screen feel slow.
- Said **while** the thing happens ("Now I upload it — the panel shows it as processed"), not
  long before or after it.
- The situation comes before the result: what is in stock or set, what the worker does, which
  number crosses the rule, and only then what appears on screen.
- Numbers from the take are welcome when they explain the scenario. Write them as placeholders
  (`{scanned}`) in the script you show and fill them from the recording (house rule 7). Never
  invent them: a retake reads a different number.
- Plain words, the user's own product words, first person if it is their voice.

If one action is long (an upload, a sync, a long scan), give it its own line, or cut the wait out
of the source afterwards (step 5). Never fast-forward it.

**Plan the panel side at the same time (house rule 1).** For each step, write down which panel
page proves it: the setting page (the field and its value) and the list or record page that
changes (which row, and how you will find and highlight it). Show this plan to the user together
with the lines.

## 2. Make the voice

**User's cloned voice (ElevenLabs connector).** The tools are `creative_list_voices`,
`creative_generate_speech`, `creative_get_flow_run_status` (load them with ToolSearch).
1. `creative_list_voices` → find the user's own voice (usually their name; memory may say which).
   Take the voice_id from this list, not from memory.
2. One call per line: model `eleven_v4`, `generations_count: 1` (the default is 4 — four times
   the cost). Run once with `estimate_only` first and tell the user the cost if it is more than
   a few cents. Never re-send a call "to retry" — every call is charged.
3. `creative_get_flow_run_status` → `content_url` (signed, expires in ~2 h) → `curl -o A.mp3`.
4. Measure each line: `ffprobe -v error -show_entries format=duration -of csv=p=0 A.mp3`.
   You need these lengths while recording. A line with a placeholder is made **after** the take,
   once the number is known from the recording; during the take, wait about 10 s for it (the cut
   removes the extra) and place it on the real event afterwards (step 5).
5. You cannot hear the clips, so check their words: an offline speech-to-text turns each clip back into
   text to compare with the line. `assets/explainer/tools/voice_check.py` does this for a whole script, and
   `references/explainer.md` (section 6) says how to run it. The first run found "SEO" spoken as "S-I-O".

**No clone of the user's voice?** Use the ElevenLabs library voice **"Ava - Clear Warm Educator"** (English).
It is in the ElevenLabs voice library: find it with `creative_list_voices` (`search: "Ava"`) and take its id
from that answer. Earlier training videos used it, so videos made with it sound like one series.

**No ElevenLabs at all.** macOS: `say -v '<voice>' -o A.aiff "text"` works offline (`say -v '?'` lists voices).
Windows: the built-in voice, through PowerShell's `System.Speech` (see `assets/explainer/tools/voice_draft.mjs`).
Apple **Personal Voice** cannot be saved to a file (AVSpeechSynthesizer.write returns nothing)
and sounds robotic — do not offer it as the answer to "make it sound like me".

## 3. Prepare the screens

**Phone (Android).** Turn on visible touches so viewers see each tap, and remember the old value:
```bash
adb -s <id> shell settings get system show_touches     # remember it
adb -s <id> shell settings put system show_touches 1
```
Record to **MKV**, never MP4 — an MP4 stopped by a signal loses its index and is unreadable:
```bash
cue scrcpy_launch      # the cue() helper from step 4
scrcpy -s <id> --no-audio --record="$D/phone.mkv" > "$D/scrcpy.log" 2>&1 &
```
Stop it later with `kill -INT $(pgrep -x scrcpy)`. Put `show_touches` back afterwards.
- scrcpy started with `&` from a script ignores SIGINT: stop it with `kill -TERM <pid>`.
- scrcpy 4.0 does not print "Recording started", and the file stays at 0 bytes until the screen
  first changes. Wait for the file to grow, or let the first tap start it.
- Some handhelds (Zebra TC22R) tag the video colour as "ycgco", and ffmpeg's scale then fails.
  Remux once before using it:
  `ffmpeg -i phone.mkv -c copy -bsf:v h264_metadata=matrix_coefficients=6:colour_primaries=6:transfer_characteristics=6 phone_fixed.mkv`.

**Panel window (house rule 1).** The page you drive with the browser tools is often *not* the
active tab of the user's (full-screen) Chrome, so it cannot be recorded. Open it as its own
small window instead:
1. Inject a button with `onclick="window.open(url,'demorec','popup')"` into the page, and click
   it with the browser's computer tool. Click coordinates are in the screenshot frame, not CSS
   pixels. You now have a separate window you can record.
2. In that window set `document.title = 'DEMOREC ' + document.title`. If the page is too big,
   set `document.documentElement.style.zoom = '0.8'`.
3. To refresh data after an action without a white flash, fetch the page and swap only the
   table body (`table tbody`), then highlight the changed row again (a yellow background and a
   coloured border).
4. Crop below Chrome's "started debugging this browser" bar and above any "Claude is active"
   toast. Measure it on a test frame (for example `2392:1426:354:390`).
5. A tab the user drags into its own window leaves the browser tool's tab group. Record it by
   its title prefix (`rec_window.py` matches the title prefix).
6. Simpler, when it works: if the browser tool's tab is the **active tab** of a window, set its
   title marker and record that window directly. You then drive the panel with the normal
   browser tools (navigate, `javascript_tool` to highlight) between the parts of the phone
   script. **That window may be the user's main Chrome window**, with private tabs, bookmarks
   and the "started debugging" bar on top. Crop everything above the page, measured on frames
   from the whole take, because the debugging bar appears partway through (once: top 352
   Retina px).

**Window (browser, panel, any app).** Give the window a unique title so you record the right one.
For a browser page, set `document.title = 'DEMOREC ' + document.title` through the browser tool.
Then:
```bash
python3 "<skill dir>/scripts/rec_window.py" --list                          # app | title | size
python3 "<skill dir>/scripts/rec_window.py" "$D" "Google Chrome" "DEMOREC" &   # writes window.mov + window_start_ms
```

**No handheld: one window, several windows, or the whole screen.** A video does not need a phone. The
builder lays out what it gets: a handheld on the left (optional) and up to four window recordings beside it
(one fills the area, two sit side by side, three or four make a 2 × 2 grid).
- **Several windows** (two Chrome windows, Chrome and another app): start one recorder per window, each with
  its own folder, then pass each to `compose` with its own `--window`, `--window-start` and `--crop`, in the
  same order.
- **The whole screen** (many apps, switching between them): `python3 "<skill dir>/scripts/rec_window.py" "$D/screen" --screen`
  (`--screen 2` for a second display). Everything on that screen is recorded, notifications too: close
  private windows and turn on Do Not Disturb first.

**Privacy — check this before the real take.** A browser window recording includes the tab strip
and the bookmarks bar: other tabs' titles (mail, banking, a 2FA page) end up in the video. So:
- Do a 3-second test recording, pull one frame
  (`ffmpeg -ss 1 -i window.mov -frames:v 1 f.png`), look at it, and find the pixel row where the
  page starts. The crop is `W:H-top:0:top` (Retina pixels, e.g. `3064:1706:0:218`).
- Crop the test frame and look again: nothing but the page may remain.
- Never switch, reorder or activate the user's tabs blindly to find the page — use the title marker.
- Anything private that is *inside* the page (a password field, someone's email) cannot be
  cropped: choose a screen without it, or a demo/test account.

## 4. Record

Timeline zero = the first frame of the window recording (`window_start_ms`). Log every moment
that matters, in epoch milliseconds:
```bash
cue() { echo "$1 $(python3 -c 'import time;print(int(time.time()*1000))')" >> "$D/cues.txt"; }
```
1. Start both recorders; wait until `window_start_ms` exists and scrcpy says "Recording started".
2. **Sync tap:** `cue sync`, then immediately do one tap on the phone that changes the screen
   clearly (open a screen). This is how the two recordings get lined up later.
3. For each line: `cue A`, do the action at once, then wait **the line's length + about 0.5 s**
   before the next cue, so lines never talk over each other. Don't wait longer "to be safe" —
   but waiting too long is harmless now, `tighten` removes it.
4. Results that must be read (a status turning green, a row appearing): make sure they appear on
   screen; `tighten` keeps the end of each action on screen at normal speed.
5. `touch "$D/stop"`, `kill -INT $(pgrep -x scrcpy)`, restore `show_touches`.

Drive the phone with `adb shell input tap/swipe/text` and the browser with the browser tools,
from your own plan — the user is not at the keyboard. Never type real passwords; use what the
user gave you for this purpose or an already signed-in session.

**Script the phone take** with `scripts/take_lib.sh` (source it from a zsh script in `$D`):
- `wait_desc` polls the screen (uiautomator) for a label.
- `tap_desc` taps an element by its label.
- `until_ms` holds until a line's length has passed.
- Every wait aborts on an in-app update pop-up ("New Update", "Automatic Update", "unknown
  apps"). Blind taps once landed in such a pop-up mid-take.

Flutter apps expose their labels as `content-desc`. A panel change in the middle of the take
(a setting switched from one value to another) is done between two script parts, while the
recorders keep running. That stretch is cut out in step 5.

## 5. Line up and build

Phone offset: find the sync tap in the phone video, then
`phone_start = (that change time) − (sync_ms − window_start_ms) / 1000`.
```bash
python3 scripts/demo.py changes "$D/phone.mkv"        # times the phone screen changed
```
Pick the change closest to `(sync_ms − scrcpy_launch_ms) / 1000` — usually a fraction of a second
earlier, because scrcpy needs a moment to connect. Do not just take the first change: the clock
or a notification may change first. Each line's place: `(cue_ms − window_start_ms) / 1000` seconds.

```bash
python3 scripts/demo.py compose --output "$D/full.mp4" \
  --phone "$D/phone.mkv" --phone-start 23.246 \
  --window "$D/window.mov" --crop 3064:1706:0:218 \
  --title "TICKET-123 · What is fixed, in plain words" \
  --subtitle "App v1.2.3  ·  Phone model (left)  ·  Web panel (right)" \
  --line A.mp3@2.65 --line B.mp3@48.42 --line C.mp3@123.1
```
Phone only or window only also work (leave the other out). Repeat `--window` (with its `--window-start` and
`--crop`) for up to four windows. Lay in sound effects with `--sfx "<skill dir>/assets/sounds/ready/tap.wav@12.4"`. `compose` warns when two lines overlap.
For a task or bug video, phone only is the exception (house rule 1).

**Cut the waits out of the source first (house rule 3).** Navigation between the parts, long
server waits and a panel change mid-take do not belong in the video. Trim the kept stretches
and join them, then shift every `--line` offset by the cut length, and pass `--duration`:
```bash
ffmpeg -i phone_fixed.mkv -filter_complex "[0:v]fps=30,split=2[a][b];\
[a]trim=27:77.3,setpts=PTS-STARTPTS[s1];[b]trim=108.5:116.3,setpts=PTS-STARTPTS[s2];\
[s1][s2]concat=n=2:v=1:a=0[v]" -map "[v]" -c:v libx264 -crf 16 src.mp4
```
Cut the window recording at the same places, so both sides stay in step. A scrcpy file has a
variable frame rate and ends at its last changed frame, so add `tpad=stop_mode=clone` to the
end, or pass `--duration`.

**Captions and the enlarged fix (house rules 4 and 5).**
- Draw cards with `python3 "<skill dir>/scripts/card.py" caption out.png <x> <y> <w> <h> "#Heading" "body" "!highlight"`.
  - In the handheld + panel layout, put a header card in the top band (about y 0–142) and the
    step card under the panel (about y 938–1080), with the panel scaled to fit between them.
  - In the phone-only layout, put the step card in the empty right half.
- Cards come out at exactly 1920×1080. Overlay them as they are, with `-loop 1 -framerate 30`. Never
  scale cards inside ffmpeg: with nine 4K cards scaled on every frame, one render took over 10 minutes.
- Overlay each card with `enable='between(t,a,b)'`.
- For the enlarged fix, split the phone (or panel) source, crop the changed part, scale it up,
  `pad=iw+8:ih+8:4:4:color=0x74C7FF` for the border, and overlay it only while it is on screen.
- In zsh, `"$B[z3]"` is an array index, not "$B then [z3]". Write `${B}` inside filter strings,
  or write the filter to a file with a quoted heredoc and pass `-filter_complex_script`.

## 6. Tighten — at normal speed only

```bash
python3 scripts/demo.py tighten "$D/full.mp4" "$D/final.mp4" --max-speed 1 --max-gap 2.5 --hold 2 --keep <fix-a>-<fix-b>
```
What it does, so you can explain or adjust it:
- The voice is never touched: every line plays at normal speed, with a short breath around it.
- Between lines, parts where **nothing moves** are cut.
- With `--max-speed 1`, parts that move but have no voice are **not** sped up (house rule 3).
  Without it, they are fast-forwarded up to 12×, which made two videos impossible to follow.
  If a moving silent part is too long, cut it out of the source (step 5) or add a line.
- It starts with a short look at the first screen and ends with ~1.5 s on the final screen.
- It prints the plan and then runs `check` on the result.

If you already cut the source by hand (step 5) and every still is under ~3 s, you can skip
`tighten`. Run `check` either way.

Useful options: `--keep 120-124` keeps source seconds 120–124 untouched (the fix screen the
viewer must read), and `--plan-only`. If the narration is not the only sound (the app beeps),
pass the voice track with `--speech`.

## 7. Check before you hand it over

1. `python3 scripts/demo.py check final.mp4`. You want: voice about 60 % or more, and no DEAD
   stretch over about 3 s. A "silent … long action with no line" warning means a long action
   has no narration: add a line (one more voice clip, re-compose), cut it, or accept it knowingly.
2. Look at it: a contact sheet shows the whole story at a glance —
   `ffmpeg -i final.mp4 -vf "fps=1/2,scale=384:-2,tile=5x6:padding=4" -frames:v 1 sheet.png` —
   then Read the PNG. Confirm all of these:
   - the right screens are shown;
   - **a stranger could say when the behaviour happens and why** (house rule 10): the rule is
     said first, and each result follows the numbers that cause it;
   - nothing private is visible;
   - **no real person's or customer's name** on screen or in the voice, and the account is a
     demo account (house rule 11);
   - the title is readable;
   - the fix is visible;
   - **the panel data is next to the handheld** (house rule 1);
   - each step has its caption;
   - the enlarged crops are not cut at any edge.
3. Give the file a clear name (it becomes the title on most sites), e.g.
   `TICKET-123 Upload no longer stuck.mp4`, and send it to the user with SendUserFile.
4. **Copy the final video out of the scratchpad at once**, to `~/Movies/demo-videos/` (Windows:
   `~/Videos/demo-videos/`), and keep
   the voice clips and raw recordings until it is shared. The scratchpad can be emptied
   overnight. That happened to one task video before its Loom upload, and every working
   file was gone with it.

## 8. Share — only where the user says

Uploading publishes the video, so ask where it goes unless the user already said.
- **Loom (through the browser):** open the user's Loom folder in their signed-in browser. Loom's
  upload uses a hidden file input: use the browser tool's file upload on that `input[type=file]`,
  then New video → Upload a video → "Upload 1 file". Read back the share link. (Atlassian's Loom
  MCP tools may say "Loom workspace not provisioned" — then the browser is the way.)
  The upload tool takes at most 10 MB per call and needs the Claude extension connected in Chrome. A
  short demo fits; a long video (an explainer is often over 100 MB) does not: say so, give the user the
  file's path, and let them drag it into Loom themselves.
- A shared Loom account or folder shows the video to everyone who uses it. Say so before uploading a
  video that names customers or people.
- **Jira / Slack / email:** attach the file or post the Loom link where the user asked.
Save the user's voice id and upload folder to memory the first time, so next time needs no questions.

## Things that went wrong before (and the fix)

| Problem | Fix |
|---|---|
| scrcpy MP4 unreadable after stopping | record `.mkv`; stop with `kill -INT $(pgrep -x scrcpy)` |
| ScreenCaptureKit crash `CGS_REQUIRE_INIT` | script calls `NSApplication.shared` first (already in `rec_window.swift`) |
| Phone video has a variable frame rate, cuts land wrong | `compose` runs `fps=30` before `trim` (already built in) |
| `drawtext` filter missing in ffmpeg | text is drawn by `card.py` |
| Narration said "four tags" but 175 were read | a number from the take is a placeholder, filled from the recording (house rule 7) |
| A task video showed every result page, but the viewer could not tell when or why a worker is blocked | house rule 10: open with the rule and all its conditions; say the numbers that cross it before each result |
| A browser tab jump showed a private 2FA page | find the window by title marker; never cycle tabs; crop the tab strip |
| Video slow, long silent still parts | cut them from the source or `tighten --max-speed 1`, then `check` |
| Voice robotic (Apple Personal Voice) | ElevenLabs clone of the user's voice |
| Task video recorded phone-only; the panel data was missing | house rule 1: handheld + panel, setting and changed record on screen |
| Phone-only video was "not good at all": the handheld changed too fast to follow | panel next to it, a caption per step |
| Raw screen recording without a voice was rejected | every task video goes through this skill |
| Fast-forwarded video was "too fast, I can't understand the changes" | `--max-speed 1`; cut waits from the source instead |
| "Hey <name>!" and "[warmly] let me know what you think!" felt wrong | plain, professional-relaxed tone, no greeting tags |
| Videos showed the developer's real name and talked about a colleague, so they could not go to customers (2026-12-08) | house rule 11: demo account, made-up names, no internal talk |
| "S K U" read letter by letter with gaps; "skew" also wrong | IPA letters on `eleven_v4`: `/ˌɛs keɪ ˈjuː/` |
| Blind adb taps landed in an in-app update pop-up | `take_lib.sh` waits abort on the pop-up |
| Caption PNG came out huge / off screen (old AppKit cards drew at 2×) | `card.py` draws at 1920×1080: overlay as is |
| ffmpeg "No such filter: ''" | zsh read `$B[z3]` as an array index: use `${B}` |
| A voice clip said a word wrong ("SEO" as "S-I-O") and it was only found by a speech-to-text check | check the words of every clip before building (section 2, step 5) |
| A 140 MB video could not be uploaded to Loom by the browser tool | 10 MB limit: the user drags big files in themselves (section 8) |

## On Windows

**Not tested on Windows yet.** The Windows parts (`rec_window.py`'s Windows path, the Windows draft voice,
the file paths in the explainer tools) were written on a Mac and have never run on Windows. The first
time on a Windows computer: build the sample explainer draft and record one window before a real video.
If a step fails, fix the script, tell the user what was wrong, and offer to push the fix to the plugin's
repo (github.com/AmanjAmjadi/claude-video-recipe) so the next person gets it.

Claude Code on Windows runs commands in Git Bash, so the bash commands above work as written, with
these differences:

| On macOS | On Windows |
|---|---|
| `python3` | `python` (or `py`); the `python3` on Windows can be a Microsoft Store stub that does nothing |
| `rec_window.py` records the window's own pixels, even under other windows | it records the window's area of the screen (ffmpeg `gdigrab`): keep the window on top, fully on screen, and do not move it. `<app>` is the program name without `.exe`, e.g. `chrome` or `msedge`. Stop it with `touch "$D/stop"` as on macOS |
| `kill -INT $(pgrep -x scrcpy)` | `taskkill //IM scrcpy.exe` (record to `.mkv`, so the file survives the stop) |
| `say` for a free voice | the Windows voice: `voice_draft.mjs` uses it by itself; `WIN_VOICE`, `WIN_RATE` change it |
| `~/Movies/demo-videos/` | `~/Videos/demo-videos/` |
| Retina: window pixels are 2× the window size | the pixels follow the Windows display scale (100 %, 125 %, 150 %…): measure crops on a test frame, as always |

Install on Windows: Git for Windows (gives Git Bash), Python 3, Node 22+, Google Chrome, and ffmpeg,
scrcpy and adb on the PATH (all three can be installed with `winget`; find each with `winget search`).


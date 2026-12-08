# Video recipe for Claude Code

A Claude Code plugin that makes narrated videos. You ask Claude for a video in plain words; it writes the
script, shows it to you, records the screens, adds the voice, captions, titles and small sound effects, cuts the
waits, checks the result and hands you the file.

It makes two kinds of video:

1. **A recorded demo.** Whatever is on screen: a handheld, one Chrome window, two windows side by side, up to
   four windows of different apps, or the whole screen. A caption for each step and a voice that explains it.
   For a fix, a feature, a bug or a how-to.
2. **An explainer.** Nothing is recorded: charts, numbers, timelines and screenshots are drawn by code, with
   captions and chapters. For a report, a plan or a proposal.

Every video is **generic**: a demo account (ABC Co. Warehouse Demo, Shopify Demo or any other demo),
made-up names like "Adam Smith", and no colleague named. So any video can go to a customer as it is.

## Quick start: let Claude set it up

Open Claude Code in any folder and paste this prompt:

```text
Set up the "video recipe" plugin on this computer and make one test video. Work step by step:

1. Install the plugin with these two commands:
     claude plugin marketplace add AmanjAmjadi/claude-video-recipe
     claude plugin install video-recipe@claude-video-recipe
   If a command fails, stop and show me the error.
2. Read the README of the downloaded copy: ~/.claude/plugins/marketplaces/claude-video-recipe/README.md.
   Check which tools in its table "What your computer needs" are already installed on this computer.
   Show me the missing ones with the command that installs each one (Homebrew on macOS, winget on
   Windows), and wait for my yes before you install anything. Skip scrcpy and adb unless I make videos
   of a handheld.
3. Make a free test video: copy the plugin's sample explainer folder
   (plugins/video-recipe/skills/demo-video/assets/explainer in that same downloaded copy) to a new folder,
   run `bash tools/build_draft.sh "Test video - DRAFT"` there, and send me the finished file. It uses the
   computer's own voice, so it costs nothing.
4. Tell me in a few lines: what was installed, what was already there, anything that failed, and
   remind me to restart Claude Code so the video skill loads.

The Windows parts of this plugin are not tested yet. If a step fails on Windows, fix it, tell me what was
wrong, and offer to push the fix to the repo.
```

After the restart, ask for your first real video in your own words. For example:

```text
Make a short video in my own voice that shows <what you want to show>, in Chrome on the
ABC Co. demo. Show me the script first.
```

## Install by hand

In Claude Code, run these two commands once:

```
/plugin marketplace add AmanjAmjadi/claude-video-recipe
/plugin install video-recipe@claude-video-recipe
```

To get the latest version later: `/plugin marketplace update claude-video-recipe`.

## Change it

The recipe is yours to change. If a step does not fit your work, or something breaks, change it **in this
repo**, so everyone gets the fix with the next update:

1. `git clone https://github.com/AmanjAmjadi/claude-video-recipe.git`
2. Open Claude Code in that folder and ask for the change ("make the captions bigger", "add a layout for…").
3. Push it: with write access to the repo, push to it; without, fork the repo and open a pull request.

Do not keep a private changed copy: it stops getting the fixes the others make.

## What your computer needs

| Tool | What it does | macOS | Windows |
|---|---|---|---|
| **ffmpeg** | cuts and joins the video and the sound | `brew install ffmpeg` | `winget install --exact Gyan.FFmpeg` |
| **Python 3** | runs the recipe's small programs | `brew install python` | `winget install --exact Python.Python.3.12` |
| **Google Chrome** | draws the captions, titles and explainers | `brew install --cask google-chrome` | `winget install --exact Google.Chrome` |
| **Node.js** (22 or newer) | builds explainer videos | `brew install node` | `winget install --exact OpenJS.NodeJS.LTS` |
| **scrcpy** | shows and records the handheld's screen on the computer (handheld videos only) | `brew install scrcpy` | `winget install --exact Genymobile.scrcpy` (installs adb too) |
| **adb** | the cable link that drives the handheld (handheld videos only) | `brew install --cask android-platform-tools` | comes with scrcpy |
| **Xcode command-line tools** | records one window on a Mac | `xcode-select --install` | not needed |
| **Git for Windows** | gives Git Bash, which Claude Code uses on Windows | not needed | `winget install --exact Git.Git` |

On macOS, `brew` is Homebrew (https://brew.sh). On Windows, `winget` is built in. The first recording on a Mac asks
for **Screen Recording** permission (System Settings → Privacy & Security): allow it for the app Claude Code runs in.

### The voice

- **Your own voice:** an ElevenLabs account with a clone of your voice, connected to Claude. A line costs about
  one credit per letter; Claude shows the script and the cost first.
- **No clone:** the ElevenLabs library voice **"Ava - Clear Warm Educator"**, used in earlier training videos.
- **Free:** the computer's own voice (macOS `say`, or the Windows voice). Good for drafts.

### Sound effects

`plugins/video-recipe/skills/demo-video/assets/sounds/` has 11 small sounds ready to use: tap, page, swoosh, done,
typing, beep, whoosh, pop, tick, hit and impact. Its README says which sound goes with which event. No music: a video
is carried by the voice, small sounds and motion. Five of them (tap, page, swoosh, done, typing) were made with
ElevenLabs sound effects; the other six are drawn by code or ffmpeg.

## Use it

Ask Claude in your own words, for example:

- "Make a video that shows the new Transfer Out check, handheld and panel side by side."
- "Record two Chrome windows side by side: the panel on the left, <the other page> on the right."
- "Turn this report into a two-minute explainer video."

Claude agrees the script with you before it spends anything, records while you leave the computer alone, and
sends you the finished file. It uploads only where you tell it (Loom, Jira).

## macOS and Windows

> **Not tested on Windows.** The Windows parts were written on a Mac and have never run on a Windows
> computer. If you use Windows, test it first (build the sample explainer draft, then record one window).
> If something fails, fix it (Claude can do it for you), and push the fix to this repo so the next person
> gets it.

Everything was tested on macOS. One difference to know: on Windows the window recording copies the window's area of
the screen, so the window must stay on top and fully visible while it records. On macOS other windows may cover it.

The recipe itself is `plugins/video-recipe/skills/demo-video/SKILL.md`. It holds the house rules that came from
feedback on earlier videos, the steps, and a list of what went wrong before and how it was fixed.

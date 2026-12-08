#!/usr/bin/env bash
# Runs in bash: macOS, Linux, and Git Bash on Windows.
# Builds a draft video with the computer's own voice (macOS "say", or the Windows voice). It costs nothing and takes a few minutes:
# use it to set the timing and to check the pictures before any credits are spent.
# Usage:  bash tools/build_draft.sh ["Name"]
#   SAY_VOICE="Reed (English (US))"  SAY_RATE=172   the computer voice and its speed (say -v '?' lists the voices; on Windows WIN_VOICE / WIN_RATE, see voice_draft.mjs)
#   GAP / PRE / POST                 pauses between lines / before a scene's first line / after its last line
set -e
cd "$(dirname "$0")/.."
NAME="${1:-draft}"
node tools/voice_draft.mjs
node tools/timeline.mjs draft
node tools/render.mjs --workers="${WORKERS:-8}" --name=video_silent | tail -1
node tools/audio.mjs --music="${MUSIC:-0}" | tail -1
ffmpeg -v error -y -i out/video_silent.mp4 -i out/audio.m4a -c:v libx264 -preset fast -crf 23 -pix_fmt yuv420p -c:a copy -shortest -movflags +faststart "out/$NAME.mp4"
rm -f out/video_silent.mp4 out/audio_mix.wav
ffprobe -v error -show_entries format=duration,size -of csv=p=0 "out/$NAME.mp4"

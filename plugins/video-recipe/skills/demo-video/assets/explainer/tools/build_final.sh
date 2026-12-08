#!/usr/bin/env bash
# Runs in bash: macOS, Linux, and Git Bash on Windows.
# Builds the final video from the real voice clips in audio/final/ (one <line id>.mp3 per spoken line).
# Usage:  bash tools/build_final.sh "Name of the video"
#   TARGET=680     seconds of speech wanted in total. Longer clips are played a little faster, at the same pitch.
#                  Left out = natural speed.
#   MAXTEMPO=1.08  never faster than this. 1.08 lost no words in the word check; much more starts to sound rushed.
#   GAP=0.40       pause between two lines. A cloned voice pauses about 0.45 s between its own sentences,
#                  so a shorter gap sounds like a cut.
#   MUSIC=0        level of the built-in music: 0 = none (the house rule: no music; sounds and motion instead).
set -e
cd "$(dirname "$0")/.."
NAME="${1:-final}"
node tools/voice_final.mjs list
node tools/voice_final.mjs manifest --target="${TARGET:-100000}" --max="${MAXTEMPO:-1.08}"
GAP="${GAP:-0.40}" PRE="${PRE:-0.36}" POST="${POST:-0.46}" node tools/timeline.mjs final
node tools/render.mjs --workers="${WORKERS:-8}" --name=video_silent | tail -1
node tools/audio.mjs --music="${MUSIC:-0}" | tail -1
ffmpeg -v error -y -i out/video_silent.mp4 -i out/audio.m4a -c:v libx264 -preset fast -crf 23 -pix_fmt yuv420p -c:a copy -shortest -movflags +faststart "out/$NAME.mp4"
rm -f out/video_silent.mp4 out/audio_mix.wav
# The scratchpad can be emptied overnight: the finished file also goes somewhere that lasts.
KEEP="${VIDEO_DIR:-$HOME/Movies/demo-videos}"; [ -n "$VIDEO_DIR" ] || [ -d "$HOME/Movies" ] || KEEP="$HOME/Videos/demo-videos"
mkdir -p "$KEEP" && cp "out/$NAME.mp4" "$KEEP/$NAME.mp4" && echo "kept a copy in $KEEP"
ffprobe -v error -show_entries format=duration,size -of csv=p=0 "out/$NAME.mp4"
# DEMO_PY: the skill's scripts/demo.py (the project is usually copied away from the skill, so it cannot find it alone).
for PY in python3 python py; do "$PY" -c 'import sys' >/dev/null 2>&1 && break; done
if [ -n "$DEMO_PY" ] && [ -f "$DEMO_PY" ]; then "$PY" "$DEMO_PY" check "out/$NAME.mp4" | tail -3; fi

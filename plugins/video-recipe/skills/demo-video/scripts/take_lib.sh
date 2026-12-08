# Helpers for a scripted phone take. Works in zsh (macOS) and bash (macOS, and Git Bash on Windows).
# In your take script:
#   DEV=<adb serial>; source <skill dir>/scripts/take_lib.sh; cd "$D"
# Cues go to ./cues.txt in epoch ms (see SKILL.md step 4).
_TAKE_LIB_DIR="$(cd "$(dirname "${BASH_SOURCE[0]:-$0}")" && pwd)"
# python3 on macOS; on Windows usually "python" or "py" (the "python3" there may be a Store stub).
for _p in python3 python py; do
  if "$_p" -c 'import sys' >/dev/null 2>&1; then PY="$_p"; break; fi
done
now() { "$PY" -c 'import time;print(int(time.time()*1000))'; }
cue() { echo "$1 $(now)" >> cues.txt; echo "cue $1"; }
tap() { adb -s "$DEV" shell input tap "$1" "$2"; }
dump() { adb -s "$DEV" shell uiautomator dump /sdcard/ui.xml >/dev/null 2>&1; adb -s "$DEV" shell cat /sdcard/ui.xml > ui.xml; }
# Stops the take when an in-app update pop-up is on screen (blind taps once landed in one).
guard() { grep -q -i -E "New Update|Automatic Update|unknown apps" ui.xml && { echo "ABORT: update pop-up"; exit 2; }; return 0; }
# wait_desc "label" <timeout_s>: wait until a label is on screen.
wait_desc() { local end=$(( $(date +%s) + $2 ))
  while [ "$(date +%s)" -lt "$end" ]; do dump; guard; grep -q -- "$1" ui.xml && return 0; sleep 0.3; done
  echo "TIMEOUT waiting for: $1"; exit 3; }
# tap_desc "label": tap the first element whose label contains it.
tap_desc() { dump; guard; local xy; xy=$("$PY" "$_TAKE_LIB_DIR/find_node.py" ui.xml "$1")
  [ -z "$xy" ] && { echo "NOT FOUND: $1"; exit 4; }; tap "${xy% *}" "${xy#* }"; }
# until_ms <epoch_ms>: hold until that moment (T + line length + ~0.5 s).
until_ms() { while [ "$(now)" -lt "$1" ]; do sleep 0.1; done; }

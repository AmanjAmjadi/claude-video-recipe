"""Save the real voice clips. Give it one line per clip on standard input:

    <line id> <signed mp3 link>

The link is `content_url` from ElevenLabs `creative_get_flow_run_status`. It stops working after about two hours.

    python3 tools/voice_dl.py < tmp/links.txt        -> audio/final/<line id>.mp3

A clip that is already there is kept. To remake a line, first move its old clip to audio/final/old/.
"""
import os
import subprocess
import sys

os.makedirs("audio/final", exist_ok=True)
ok = 0
for line in sys.stdin:
    p = line.split()
    if len(p) != 2:
        continue
    lid, url = p
    out = f"audio/final/{lid}.mp3"
    if os.path.exists(out):
        print("exists", lid)
        continue
    r = subprocess.run(["curl", "-s", "-f", "-m", "90", "-o", out, url])
    if r.returncode != 0 or os.path.getsize(out) < 2000:
        print("FAILED", lid, r.returncode)
        if os.path.exists(out):
            os.remove(out)
        continue
    d = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", out],
                       capture_output=True, text=True).stdout.strip()
    print(lid, d)
    ok += 1
print("saved", ok)

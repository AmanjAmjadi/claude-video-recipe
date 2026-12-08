"""Check the FINISHED video file: turn its whole sound track back into text with word times (on this
Mac, no network) and compare each line's first words with the time the timeline says the line starts.
Shows that the voice sits where the captions and the motion expect it, and that the words survived the mix.

  HF_HUB_OFFLINE=1 /path/to/venv/bin/python tools/sync_check.py "out/<name>.mp4"
"""
import difflib
import json
import os
import re
import statistics
import subprocess
import sys

os.environ.setdefault("HF_HUB_OFFLINE", "1")
from faster_whisper import WhisperModel  # noqa: E402

NUM = {"zero": "0", "one": "1", "two": "2", "three": "3", "four": "4", "five": "5", "six": "6",
       "seven": "7", "eight": "8", "nine": "9", "ten": "10", "twelve": "12", "twenty": "20"}


def norm(s):
    s = s.lower().replace("’", "'")
    s = re.sub(r"[^a-z0-9' ]+", " ", s)
    return [NUM.get(w, w) for w in s.split()]


def close(a, b):
    return a == b or difflib.SequenceMatcher(None, a, b).ratio() >= 0.72


def main():
    video = sys.argv[1]
    wav = "tmp/final_audio_16k.wav"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", video, "-vn", "-ac", "1", "-ar", "16000", wav], check=True)
    model = WhisperModel("small.en", device="cpu", compute_type="int8")
    segs, _ = model.transcribe(wav, beam_size=5, language="en", word_timestamps=True,
                               condition_on_previous_text=False, vad_filter=False)
    words = []
    for s in segs:
        for w in s.words:
            for tok in norm(w.word):
                words.append((w.start, tok))
    json.dump(words, open("tmp/final_words.json", "w"))
    tl = json.load(open("timeline.json"))
    offs, missed = [], []
    for sc in tl["scenes"]:
        for ln in sc["lines"]:
            exp = sc["start"] + ln["start"]
            want = norm(ln["say"])[:4]
            best = None
            for i, (t, tok) in enumerate(words):
                if t < exp - 2.5:
                    continue
                if t > exp + 4:
                    break
                got = [x[1] for x in words[i:i + len(want)]]
                hits = sum(1 for a, b in zip(want, got) if close(a, b))
                if hits >= max(2, len(want) - 1) and close(want[0], got[0]):
                    best = t - exp
                    break
            if best is None:
                missed.append(ln["id"])
            else:
                offs.append((best, ln["id"]))
    v = [o for o, _ in offs]
    print(f"lines {len(v) + len(missed)}, found {len(v)}, not found {len(missed)} {missed}")
    print(f"voice start minus timeline start: median {statistics.median(v):+.2f} s, "
          f"min {min(v):+.2f} s, max {max(v):+.2f} s")
    far = [(round(o, 2), i) for o, i in offs if abs(o - statistics.median(v)) > 0.45]
    print("more than 0.45 s away from the usual offset:", far)


main()

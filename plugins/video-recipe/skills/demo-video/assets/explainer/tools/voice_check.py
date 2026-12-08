"""Turn every final voice clip back into text on this Mac (no network, no credits) and compare it
with the line it should say. I cannot hear, so this is the check that the words are right.

Run with a Python that has faster_whisper and the cached small.en model:
  HF_HUB_OFFLINE=1 /path/to/venv/bin/python tools/voice_check.py [--raw]
  (--raw checks the clips before they were sped up; CHECK_PROMPT="Name One, Name Two" + --prompt biases the spelling)
Writes audio/final/voice_check.json and prints the lines that differ most.
"""
import difflib
import json
import os
import re
import sys

os.environ.setdefault("HF_HUB_OFFLINE", "1")
from faster_whisper import WhisperModel  # noqa: E402

USE_PROMPT = "--prompt" in sys.argv
RAW = "--raw" in sys.argv
# A prompt with the right spellings makes the report shorter but can HIDE a wrong word: keep it off for the real check.
PROMPT = os.environ.get("CHECK_PROMPT", "")

# The same letter-sound spellings that script.mjs ttsText() writes. Add yours here.
IPA = {"/ˌɑːr ɛf aɪ ˈdiː/": "rfid", "/ˌɛs keɪ ˈjuː/": "sku", "/ˌiː piː ˈsiː/": "epc"}

NUM = {"zero": "0", "one": "1", "two": "2", "three": "3", "four": "4", "five": "5", "six": "6",
       "seven": "7", "eight": "8", "nine": "9", "ten": "10", "eleven": "11", "twelve": "12",
       "thirteen": "13", "twenty": "20", "thirty": "30", "fifty": "50", "hundred": "100"}


def norm(s):
    for ipa, word in IPA.items():  # letter sounds written for the voice, back to the word a listener hears
        s = s.replace(ipa, word)
    s = s.lower().replace("’", "'")
    s = s.replace("%", " percent").replace("$", " dollars ")
    s = re.sub(r"[^a-z0-9' ]+", " ", s)
    return [NUM.get(w, w) for w in s.split()]


def main():
    model = WhisperModel("small.en", device="cpu", compute_type="int8")
    lines = json.load(open("audio/final/lines.json"))
    rows = []
    for ln in lines:
        path = f"audio/final/{ln['id']}{'.raw' if RAW else ''}.wav"
        segs, _ = model.transcribe(path, beam_size=5, language="en",
                                   initial_prompt=PROMPT if USE_PROMPT else None,
                                   condition_on_previous_text=False)
        heard = " ".join(s.text.strip() for s in segs)
        a, b = norm(ln["text"]), norm(heard)
        ratio = difflib.SequenceMatcher(None, a, b).ratio()
        diff = [f"{tag}: {' '.join(a[i1:i2])!r} -> {' '.join(b[j1:j2])!r}"
                for tag, i1, i2, j1, j2 in difflib.SequenceMatcher(None, a, b).get_opcodes()
                if tag != "equal"]
        rows.append({"id": ln["id"], "ratio": round(ratio, 3), "want": ln["text"], "heard": heard,
                     "diff": diff})
    name = f"voice_check{'_prompt' if USE_PROMPT else ''}{'_raw' if RAW else ''}.json"
    json.dump(rows, open(f"audio/final/{name}", "w"), ensure_ascii=False, indent=1)
    exact = sum(1 for r in rows if not r["diff"])
    print(f"clips {len(rows)}, word-for-word the same: {exact}, differ: {len(rows) - exact}")
    for r in sorted(rows, key=lambda r: r["ratio"]):
        if r["diff"]:
            print(f"{r['id']} {r['ratio']}: " + " | ".join(r["diff"]))


main()

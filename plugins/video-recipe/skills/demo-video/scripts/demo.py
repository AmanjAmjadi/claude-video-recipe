#!/usr/bin/env python3
"""Tools for narrated screen-demo videos (stdlib + ffmpeg only).

  compose   build a 1920x1080 side-by-side video: phone recording + window recording,
            title card, and narration lines placed at timeline seconds
  changes   print the moments where the picture changes (to sync recordings)
  tighten   remove still+silent stretches and speed up silent motion, so the video never drags
  check     report the slow parts of a finished video (silent stretches, dead stretches)

Run any subcommand with -h for its options.
"""
import argparse
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
FPS = 30


# ---------- small helpers ----------

def run(cmd):
    r = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
    if r.returncode != 0:
        sys.exit("command failed: " + " ".join(cmd[:8]) + " ...\n" + r.stderr[-3000:])
    return r


def probe(path):
    """(duration s, video stream dict or None, has audio)"""
    out = run(["ffprobe", "-v", "error", "-show_entries",
               "format=duration:stream=codec_type,width,height", "-of", "json", path]).stdout
    j = json.loads(out)
    video = next((s for s in j["streams"] if s["codec_type"] == "video"), None)
    audio = any(s["codec_type"] == "audio" for s in j["streams"])
    return float(j["format"]["duration"]), video, audio


def merge(spans, join=0.0):
    out = []
    for s, e in sorted(spans):
        if out and s <= out[-1][1] + join:
            out[-1] = (out[-1][0], max(out[-1][1], e))
        else:
            out.append((s, e))
    return out


def clip(spans, a, b):
    return [(max(s, a), min(e, b)) for s, e in spans if min(e, b) - max(s, a) > 1e-3]


def total(spans):
    return sum(e - s for s, e in spans)


def fmt(t):
    return f"{int(t // 60)}:{t % 60:05.2f}"


# ---------- analysis ----------

def motion(path, fps=10, threshold=9):
    """[(t, moving)] — a frame 'moves' when any small block of the picture visibly changed.

    The picture is shrunk so each pixel is the average of a ~10x10 block, then compared with the
    previous frame. Video noise stays under ~7 (of 255); a real change (a digit, a row, a tap) is 10+.
    Using the max block change, not the average, catches small changes on a big still screen.
    """
    fd, tmp = tempfile.mkstemp(suffix=".txt")
    os.close(fd)
    scale = "scale='if(gt(iw,ih),192,-2)':'if(gt(iw,ih),-2,192)':flags=area"
    run(["ffmpeg", "-hide_banner", "-nostats", "-i", path, "-an", "-vf",
         f"fps={fps},{scale},format=gray,tblend=all_mode=difference,signalstats,"
         f"metadata=print:key=lavfi.signalstats.YMAX:file={tmp}", "-f", "null", "-"])
    samples, t = [], None
    with open(tmp) as f:
        for line in f:
            m = re.search(r"pts_time:([\d.]+)", line)
            if m:
                t = float(m.group(1))
                continue
            m = re.search(r"YMAX=(\d+)", line)
            if m and t is not None:
                samples.append((t, int(m.group(1)) >= threshold))
    os.unlink(tmp)
    return samples


def talk_spans(path, duration, noise="-40dB", min_silence=0.35):
    """Spans where the audio is not silent (the narration)."""
    if not probe(path)[2]:
        return []
    r = run(["ffmpeg", "-hide_banner", "-nostats", "-i", path, "-vn", "-af",
             f"silencedetect=n={noise}:d={min_silence}", "-f", "null", "-"])
    starts = [max(0.0, float(x)) for x in re.findall(r"silence_start: (-?[\d.]+)", r.stderr)]
    ends = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", r.stderr)]
    silences = [(s, ends[i] if i < len(ends) else duration) for i, s in enumerate(starts)]
    talk, cur = [], 0.0
    for s, e in silences:
        if s > cur + 0.05:
            talk.append((cur, s))
        cur = max(cur, e)
    if duration > cur + 0.05:
        talk.append((cur, duration))
    return talk


def runs_of(samples, want, step):
    """Spans where samples[i].moving == want."""
    spans, start = [], None
    for t, moving in samples:
        if moving == want and start is None:
            start = t
        elif moving != want and start is not None:
            spans.append((start, t))
            start = None
    if start is not None and samples:
        spans.append((start, samples[-1][0] + step))
    return spans


def subtract(spans, cut):
    out = []
    for s, e in spans:
        pieces = [(s, e)]
        for cs, ce in cut:
            nxt = []
            for ps, pe in pieces:
                if ce <= ps or cs >= pe:
                    nxt.append((ps, pe))
                    continue
                if cs > ps:
                    nxt.append((ps, cs))
                if ce < pe:
                    nxt.append((ce, pe))
            pieces = nxt
        out += [p for p in pieces if p[1] - p[0] > 1e-3]
    return out


def report(path, speech=None, quiet=False):
    """Print how the video is paced. Returns (duration, silent spans, dead spans)."""
    duration = probe(path)[0]
    talk = merge(talk_spans(speech or path, duration))
    samples = motion(path)
    silent = subtract([(0.0, duration)], talk)
    still = runs_of(samples, False, 0.1)
    # the last ~2 s may stay still on purpose: the closing look at the result
    dead = [(s, e) for s, e in merge(intersect(silent, still))
            if e - s >= 1.0 and not (e >= duration - 0.05 and e - s <= 2.5)]
    long_silent = [(s, e) for s, e in silent if e - s > 3.0]
    if not quiet:
        print(f"length {fmt(duration)}   voice {total(talk) / duration:.0%}   "
              f"silent {total(silent):.1f}s   dead (silent + still >=1s) {total(dead):.1f}s")
        for s, e in long_silent:
            print(f"  silent  {fmt(s)} - {fmt(e)}  ({e - s:.1f}s)  long action with no line: add a line, or accept")
        for s, e in dead:
            print(f"  DEAD    {fmt(s)} - {fmt(e)}  ({e - s:.1f}s)  nothing moves and nobody talks")
        if not long_silent and not dead:
            print("  pacing OK: no silent stretch over 3 s, no dead stretch")
    return duration, silent, dead


def intersect(a, b):
    out = []
    for s1, e1 in a:
        for s2, e2 in b:
            s, e = max(s1, s2), min(e1, e2)
            if e - s > 1e-3:
                out.append((s, e))
    return out


# ---------- tighten ----------

def plan(duration, talk, samples, o):
    """[(start, end, speed)] — what to keep from the source and how fast to play it."""
    talk = merge([(max(0.0, s - o.pre), min(duration, e + o.post)) for s, e in talk], join=o.join)
    talk = merge(talk + [tuple(map(float, k.split("-"))) for k in o.keep])
    shown = merge([(t - 0.1, t + o.hold) for t, moving in samples if moving])
    if not talk:  # no narration: only drop the still parts
        return [(s, e, 1.0) for s, e in clip(shown, 0, duration)]

    edges = [0.0] + [x for s, e in talk for x in (s, e)] + [duration]
    gaps = [(edges[i], edges[i + 1]) for i in range(0, len(edges), 2)]
    segs = []
    for i, (g0, g1) in enumerate(gaps):
        first, last = i == 0, i == len(gaps) - 1
        parts = clip(shown, g0, g1)
        if first:   # a short look at the starting screen before the first line
            parts = merge(parts + [(max(g0, g1 - o.lead), g1)])
        if last:    # end on the final screen for a moment
            parts = merge(parts + [(max(g0, duration - o.end_hold), duration)])
        budget = o.end_hold + o.max_gap if last else o.max_gap
        if parts and total(parts) > budget:
            parts = merge(parts, join=1.0)          # fewer, longer pieces look calmer when sped up
            ps, pe = parts[-1]
            settle = min(o.settle, pe - ps)         # last moment of the gap plays at 1x: readable result
            parts[-1] = (ps, pe - settle)
            fast = [p for p in parts if p[1] - p[0] > 1e-3]
            speed = min(max(total(fast) / max(budget - settle, 0.2), 1.0), o.max_speed)
            # a piece shorter than ~0.3 s on screen is a flicker, not something you can see
            segs += [(s, e, max(1.0, min(speed, (e - s) / 0.3))) for s, e in fast]
            segs.append((pe - settle, pe, 1.0))
        else:
            segs += [(s, e, 1.0) for s, e in parts]
        if i < len(talk):
            segs.append((talk[i][0], talk[i][1], 1.0))

    out = []
    for s, e, sp in sorted(segs):
        if e - s < 1e-3:
            continue
        if out and s < out[-1][1] - 1e-3:       # overlap: keep the earlier piece's choice
            s = out[-1][1]
            if e - s < 1e-3:
                continue
        if out and abs(out[-1][1] - s) < 1e-3 and abs(out[-1][2] - sp) < 1e-6:
            out[-1] = (out[-1][0], e, sp)
        else:
            out.append((s, e, sp))
    return out


def render(src, segs, out, has_audio):
    work = tempfile.mkdtemp(prefix="tighten_")
    try:
        files = []
        for i, (s, e, sp) in enumerate(segs):
            frames = max(1, round((e - s) / sp * FPS))
            length = frames / FPS
            f = os.path.join(work, f"seg{i:03d}.mkv")
            cmd = ["ffmpeg", "-hide_banner", "-loglevel", "error", "-y",
                   "-ss", f"{s:.3f}", "-t", f"{e - s:.3f}", "-i", src,
                   "-vf", f"setpts=(PTS-STARTPTS)/{sp:.6f},fps={FPS},tpad=stop_mode=clone:stop_duration=1",
                   "-frames:v", str(frames),
                   "-c:v", "libx264", "-crf", "14", "-preset", "veryfast", "-pix_fmt", "yuv420p"]
            if has_audio:
                tempo = f"atempo={sp:.6f}," if sp > 1.001 else ""
                cmd += ["-af", f"{tempo}asetpts=PTS-STARTPTS,apad,atrim=0:{length:.6f}",
                        "-c:a", "pcm_s16le", "-ar", "48000", "-ac", "2"]
            else:
                cmd += ["-an"]
            run(cmd + [f])
            files.append(f)
        lst = os.path.join(work, "list.txt")
        with open(lst, "w") as fh:
            fh.writelines(f"file '{f}'\n" for f in files)
        cmd = ["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-f", "concat", "-safe", "0",
               "-i", lst, "-c:v", "libx264", "-crf", "20", "-preset", "medium", "-pix_fmt", "yuv420p"]
        cmd += ["-c:a", "aac", "-b:a", "192k"] if has_audio else ["-an"]
        run(cmd + ["-movflags", "+faststart", out])
    finally:
        shutil.rmtree(work, ignore_errors=True)


def cmd_tighten(o):
    duration, _, has_audio = probe(o.input)
    talk = talk_spans(o.speech or o.input, duration)
    samples = motion(o.input)
    segs = plan(duration, talk, samples, o)
    out_len = sum((e - s) / sp for s, e, sp in segs)
    print(f"source {fmt(duration)}  ->  about {fmt(out_len)}   (voice in source: {total(talk):.1f}s)")
    for s, e, sp in segs:
        kind = "1x" if sp == 1.0 else f"{sp:.1f}x faster"
        print(f"  keep {fmt(s)} - {fmt(e)}  {kind}")
    if o.plan_only:
        return
    render(o.input, segs, o.output, has_audio)
    print(f"\nwrote {o.output}")
    report(o.output)


# ---------- compose ----------

def fit(w, h, box_w, box_h):
    k = min(box_w / w, box_h / h)
    return int(w * k) // 2 * 2, int(h * k) // 2 * 2


def cmd_compose(o):
    if not (o.phone or o.window):
        sys.exit("need --phone and/or --window")
    if len(o.window) > 4:
        sys.exit("at most 4 --window")
    W, H, M = 1920, 1080, 30
    top = 150 if o.title else 40
    inputs, chains, layers = [], [], []

    lengths = []
    if o.phone:
        pd, pv, _ = probe(o.phone)
        lengths.append(pd - o.phone_start)
    wins = []  # (file, start second, crop or None, video info)
    for i, f in enumerate(o.window):
        start = o.window_start[i] if i < len(o.window_start) else 0.0
        crop = o.crop[i] if i < len(o.crop) else None
        wd, wv, _ = probe(f)
        lengths.append(wd - start)
        wins.append((f, start, crop, wv))
    lines = []
    for spec in o.line:
        path, at = spec.rsplit("@", 1)
        lines.append((path, float(at), probe(path)[0]))
    duration = o.duration or max(lengths + [at + d + 2 for _, at, d in lines])

    x_right = M
    if o.phone:
        pw, ph = fit(pv["width"], pv["height"], 560, H - 80)
        inputs.append(o.phone)
        chains.append(f"[{len(inputs) - 1}:v]fps={FPS},trim=start={o.phone_start},setpts=PTS-STARTPTS,"
                      f"scale={pw}:{ph}:flags=lanczos,tpad=stop_mode=clone:stop_duration={duration}[ph]")
        px = M if o.window else (W - pw) // 2 if not o.title else M
        layers.append(("ph", px, 40))
        x_right = px + pw + 25
    if wins:
        # One window fills the area; two sit side by side; three or four make a 2 x 2 grid.
        n = len(wins)
        cols = 1 if n == 1 else 2
        rows = (n + cols - 1) // cols
        gap = 20
        area_w, area_h = W - M - x_right, H - 40 - top
        cell_w, cell_h = (area_w - gap * (cols - 1)) // cols, (area_h - gap * (rows - 1)) // rows
        for i, (f, start, crop_spec, wv) in enumerate(wins):
            cw, ch = wv["width"], wv["height"]
            crop = ""
            if crop_spec:
                cw, ch = (int(v) for v in crop_spec.split(":")[:2])
                crop = f"crop={crop_spec},"
            ww, wh = fit(cw, ch, cell_w, cell_h)
            inputs.append(f)
            chains.append(f"[{len(inputs) - 1}:v]fps={FPS},trim=start={start},setpts=PTS-STARTPTS,{crop}"
                          f"scale={ww}:{wh}:flags=lanczos,tpad=stop_mode=clone:stop_duration={duration}[wi{i}]")
            cx = x_right + (i % cols) * (cell_w + gap) + (cell_w - ww) // 2
            cy = top + (i // cols) * (cell_h + gap) + (cell_h - wh) // 2
            layers.append((f"wi{i}", cx, cy))

    if o.title:
        png = os.path.splitext(o.output)[0] + "_title.png"
        tx = x_right if o.phone else M
        run([sys.executable, os.path.join(HERE, "card.py"), "title", png, str(tx), "52", o.title, o.subtitle or ""])
        inputs.append(png)
        chains.append(f"[{len(inputs) - 1}:v]scale={W}:{H}[ti]")
        layers.append(("ti", 0, 0))

    sounds = lines + [(path, float(at), 0.0) for path, at in (spec.rsplit("@", 1) for spec in o.sfx)]
    for path, _, _ in sounds:
        inputs.append(path)
    first_line = len(inputs) - len(sounds)
    if sounds:
        delays = "".join(f"[{first_line + i}:a]adelay={int(at * 1000)}:all=1[n{i}];" for i, (_, at, _) in enumerate(sounds))
        mix = "".join(f"[n{i}]" for i in range(len(sounds)))
        chains.append(f"{delays}{mix}amix=inputs={len(sounds)}:normalize=0:duration=longest,"
                      f"apad=whole_dur={duration},atrim=0:{duration},aformat=sample_rates=48000:channel_layouts=stereo[aud]")
    else:
        chains.append(f"anullsrc=r=48000:cl=stereo,atrim=0:{duration}[aud]")

    base = f"color=c={o.bg}:s={W}x{H}:r={FPS}:d={duration}[bg]"
    graph, cur = [base] + chains, "bg"
    for i, (name, x, y) in enumerate(layers):
        graph.append(f"[{cur}][{name}]overlay={x}:{y}:shortest=1[l{i}]")
        cur = f"l{i}"

    cmd = ["ffmpeg", "-hide_banner", "-loglevel", "error", "-y"]
    for p in inputs:
        cmd += (["-loop", "1", "-i", p] if p.endswith(".png") else ["-i", p])
    cmd += ["-filter_complex", ";".join(graph), "-map", f"[{cur}]", "-map", "[aud]", "-t", f"{duration}",
            "-c:v", "libx264", "-crf", "17", "-preset", "veryfast", "-pix_fmt", "yuv420p",
            "-c:a", "aac", "-b:a", "192k", o.output]
    run(cmd)
    print(f"wrote {o.output}  ({fmt(duration)})")

    for (pa, a1, d1), (pb, a2, _) in zip(lines, lines[1:]):
        if a1 + d1 + 0.2 > a2:
            print(f"  WARNING: {os.path.basename(pa)} ({a1:.1f}s + {d1:.1f}s) runs into "
                  f"{os.path.basename(pb)} at {a2:.1f}s — the voices overlap")


# ---------- changes / check ----------

def cmd_changes(o):
    samples = motion(o.input, fps=30)
    starts = [s for s, _ in runs_of(samples, True, 1 / 30) if o.start <= s <= o.end]
    print(" ".join(f"{s:.3f}" for s in starts) or "no changes in that range")


def cmd_check(o):
    report(o.input, o.speech)


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = p.add_subparsers(dest="cmd", required=True)

    c = sub.add_parser("compose", help="side-by-side video with title and narration")
    c.add_argument("--output", required=True)
    c.add_argument("--phone", help="phone recording (scrcpy .mkv)")
    c.add_argument("--phone-start", type=float, default=0.0, help="phone video second = timeline 0")
    c.add_argument("--window", action="append", default=[],
                   help="window or screen recording (window.mov); repeat for up to 4, laid side by side / 2 x 2")
    c.add_argument("--window-start", action="append", type=float, default=[],
                   help="that window's video second = timeline 0 (one per --window, same order)")
    c.add_argument("--crop", action="append", default=[],
                   help="W:H:X:Y of that window's video to keep (one per --window, same order; '' = none)")
    c.add_argument("--title")
    c.add_argument("--subtitle")
    c.add_argument("--line", action="append", default=[], metavar="FILE@SEC",
                   help="narration clip placed at timeline second SEC (repeat)")
    c.add_argument("--sfx", action="append", default=[], metavar="FILE@SEC",
                   help="sound effect placed at timeline second SEC (repeat; assets/sounds/ready/)")
    c.add_argument("--duration", type=float, help="timeline length (default: longest source)")
    c.add_argument("--bg", default="0x10233f", help="background colour")
    c.set_defaults(fn=cmd_compose)

    t = sub.add_parser("tighten", help="cut still+silent parts, speed up silent motion")
    t.add_argument("input")
    t.add_argument("output")
    t.add_argument("--speech", help="narration-only audio, when the video's own audio has other sounds")
    t.add_argument("--max-gap", type=float, default=2.0, help="longest pause between narration lines (s)")
    t.add_argument("--lead", type=float, default=0.6, help="look at the first screen before the first line (s)")
    t.add_argument("--end-hold", type=float, default=1.5, help="final screen after the last line (s)")
    t.add_argument("--hold", type=float, default=0.6, help="after each change, show the new screen this long (s)")
    t.add_argument("--settle", type=float, default=0.6, help="end of a sped-up gap plays at 1x this long (s)")
    t.add_argument("--max-speed", type=float, default=12.0)
    t.add_argument("--pre", type=float, default=0.15, help="keep this much before each line (s)")
    t.add_argument("--post", type=float, default=0.25, help="keep this much after each line (s)")
    t.add_argument("--join", type=float, default=0.3, help="lines closer than this stay together (s)")
    t.add_argument("--keep", action="append", default=[], metavar="A-B",
                   help="source seconds A-B always kept at 1x (e.g. a result to read)")
    t.add_argument("--plan-only", action="store_true", help="print the plan, render nothing")
    t.set_defaults(fn=cmd_tighten)

    g = sub.add_parser("changes", help="times where the picture changes")
    g.add_argument("input")
    g.add_argument("--start", type=float, default=0.0)
    g.add_argument("--end", type=float, default=1e9)
    g.set_defaults(fn=cmd_changes)

    k = sub.add_parser("check", help="report slow parts of a finished video")
    k.add_argument("input")
    k.add_argument("--speech")
    k.set_defaults(fn=cmd_check)

    o = p.parse_args()
    o.fn(o)


if __name__ == "__main__":
    main()

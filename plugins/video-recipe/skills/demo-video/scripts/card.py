"""Draws a transparent 1920x1080 PNG to lay over the video: a title card or a caption card.

Works on macOS, Windows and Linux: the card is a small web page that Google Chrome (or another
Chromium browser) saves as a picture. No Python packages are needed.

  python3 card.py title   <out.png> <x> <top> "<title>" "<subtitle>"
  python3 card.py caption <out.png> <x> <y> <w> <h> "#Heading" "body line" "!highlighted line"

Caption lines: "#" starts a heading, "!" a highlighted line, anything else is body text.
Set CHROME to the browser's full path if it is not found by itself.
"""
import html
import os
import shutil
import subprocess
import sys
import tempfile

W, H = 1920, 1080
FONT = '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif'


def find_chrome():
    env = os.environ.get("CHROME")
    if env:
        return env
    candidates = []
    if sys.platform == "darwin":
        candidates = ["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
                      "/Applications/Chromium.app/Contents/MacOS/Chromium",
                      "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge"]
    elif sys.platform == "win32":
        for base in [os.environ.get("PROGRAMFILES"), os.environ.get("PROGRAMFILES(X86)"), os.environ.get("LOCALAPPDATA")]:
            if base:
                candidates += [os.path.join(base, "Google", "Chrome", "Application", "chrome.exe"),
                               os.path.join(base, "Microsoft", "Edge", "Application", "msedge.exe")]
    else:
        candidates = [shutil.which(n) or "" for n in ("google-chrome", "chromium", "chromium-browser")]
    for c in candidates:
        if c and os.path.exists(c):
            return c
    sys.exit("card.py: Google Chrome not found. Set CHROME to its full path.")


def page(body):
    return (f"<!doctype html><html><head><meta charset='utf-8'><style>"
            f"html,body{{margin:0;width:{W}px;height:{H}px;background:transparent;overflow:hidden}}"
            f"body{{font-family:{FONT};-webkit-font-smoothing:antialiased}}</style></head>"
            f"<body>{body}</body></html>")


def title_body(x, top, title, subtitle):
    out = (f"<div style='position:absolute;left:{x}px;top:{top}px;color:#fff;font-size:34px;"
           f"font-weight:700;white-space:nowrap'>{html.escape(title)}</div>")
    if subtitle:
        out += (f"<div style='position:absolute;left:{x}px;top:{top + 48}px;color:#b3c7db;font-size:22px;"
                f"white-space:nowrap'>{html.escape(subtitle)}</div>")
    return out


def caption_body(x, y, w, h, lines):
    rows = []
    for raw in lines:
        if raw.startswith("#"):
            style, text = "font-size:32px;font-weight:700;color:#fff;margin-bottom:12px", raw[1:]
        elif raw.startswith("!"):
            style, text = "font-size:27px;font-weight:600;color:#ffcc59;margin-bottom:8px", raw[1:]
        else:
            style, text = "font-size:27px;color:#dbe6f2;margin-bottom:8px", raw
        rows.append(f"<div style='{style};line-height:1.25'>{html.escape(text)}</div>")
    return (f"<div style='position:absolute;left:{x}px;top:{y}px;width:{w}px;height:{h}px;box-sizing:border-box;"
            f"background:#122a4a;border:3px solid #4d8cd9;border-radius:18px;padding:20px 28px;overflow:hidden'>"
            f"{''.join(rows)}</div>")


def render(out_png, body):
    work = tempfile.mkdtemp(prefix="card_")
    try:
        src = os.path.join(work, "card.html")
        with open(src, "w", encoding="utf-8") as f:
            f.write(page(body))
        shot = os.path.join(work, "card.png")
        cmd = [find_chrome(), "--headless=new", "--disable-gpu", "--hide-scrollbars", "--no-first-run",
               "--no-default-browser-check", f"--user-data-dir={os.path.join(work, 'profile')}",
               "--force-device-scale-factor=1", f"--window-size={W},{H}",
               "--default-background-color=00000000", f"--screenshot={shot}",
               "file:///" + src.replace(os.sep, "/").lstrip("/")]
        subprocess.run(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=60)
        if not os.path.exists(shot):
            sys.exit("card.py: Chrome did not write the picture")
        shutil.move(shot, out_png)
    finally:
        shutil.rmtree(work, ignore_errors=True)


def main(a):
    if len(a) >= 6 and a[0] == "title":
        render(a[1], title_body(int(float(a[2])), int(float(a[3])), a[4], a[5] if len(a) > 5 else ""))
    elif len(a) >= 6 and a[0] == "caption":
        x, y, w, h = (int(float(v)) for v in a[2:6])
        render(a[1], caption_body(x, y, w, h, a[6:]))
    else:
        sys.exit(__doc__)
    print("ok")


if __name__ == "__main__":
    main(sys.argv[1:])

"""Records ONE app window, or a whole screen, until <outdir>/stop exists.

  python3 rec_window.py --list                          # capturable windows: app | title | size
  python3 rec_window.py <outdir> <app> <title-prefix>   # record that window to <outdir>/window.mov
  python3 rec_window.py <outdir> --screen [N]           # record screen N (default 1) to <outdir>/window.mov

Writes <outdir>/window_start_ms (epoch ms of the first recorded frame): that is timeline zero.
Stop it with:  touch <outdir>/stop
Several windows: one recorder per window, each with its own <outdir>; compose takes them all.

macOS window: runs rec_window.swift (ScreenCaptureKit; needs the Xcode command-line tools). Other
windows on top do not show in the recording.
macOS screen: ffmpeg's avfoundation. Everything on that screen is recorded: close private windows.
Windows window: ffmpeg's gdigrab on the window. <app> is the program name without .exe ("chrome",
"msedge"). gdigrab copies the window's area of the screen, so keep the window on top and fully on
screen while recording.
Windows screen: ffmpeg's gdigrab on the whole desktop (all screens together).
"""
import os
import re
import subprocess
import sys
import threading
import time

HERE = os.path.dirname(os.path.abspath(__file__))


def now_ms():
    return int(time.time() * 1000)


def mac(args):
    os.execvp("swift", ["swift", os.path.join(HERE, "rec_window.swift")] + args)


def win_windows():
    """Visible top-level windows: (hwnd, program name, title, width, height)."""
    import ctypes
    from ctypes import wintypes
    user32, kernel32 = ctypes.windll.user32, ctypes.windll.kernel32
    out = []

    def program(hwnd):
        pid = wintypes.DWORD()
        user32.GetWindowThreadProcessId(hwnd, ctypes.byref(pid))
        h = kernel32.OpenProcess(0x1000, False, pid.value)  # PROCESS_QUERY_LIMITED_INFORMATION
        if not h:
            return "?"
        buf, size = ctypes.create_unicode_buffer(1024), wintypes.DWORD(1024)
        ok = kernel32.QueryFullProcessImageNameW(h, 0, buf, ctypes.byref(size))
        kernel32.CloseHandle(h)
        return os.path.splitext(os.path.basename(buf.value))[0] if ok else "?"

    @ctypes.WINFUNCTYPE(wintypes.BOOL, wintypes.HWND, wintypes.LPARAM)
    def each(hwnd, _):
        if user32.IsWindowVisible(hwnd):
            n = user32.GetWindowTextLengthW(hwnd)
            if n:
                buf = ctypes.create_unicode_buffer(n + 1)
                user32.GetWindowTextW(hwnd, buf, n + 1)
                r = wintypes.RECT()
                user32.GetWindowRect(hwnd, ctypes.byref(r))
                out.append((hwnd, program(hwnd), buf.value, r.right - r.left, r.bottom - r.top))
        return True

    user32.EnumWindows(each, 0)
    return [w for w in out if w[3] > 200]


def windows(args):
    if args == ["--list"]:
        for _, app, title, w, h in win_windows():
            print(f"{app} | {title} | {w}x{h}")
        return 0
    if len(args) != 3:
        sys.exit(__doc__)
    outdir, app, prefix = args
    match = [w for w in win_windows() if w[2].startswith(prefix) and w[1].lower() == app.lower()]
    if not match:
        print(f"window not found: {app} | {prefix}...  (try --list)")
        return 1
    title = match[0][2]
    return ffmpeg_record(outdir, ["-f", "gdigrab", "-framerate", "30", "-draw_mouse", "1", "-i", f"title={title}"], title)


def mac_screen_input(n):
    """avfoundation's device index of "Capture screen <n-1>"."""
    r = subprocess.run(["ffmpeg", "-hide_banner", "-f", "avfoundation", "-list_devices", "true", "-i", ""],
                       stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
    for m in re.finditer(r"\[(\d+)\] Capture screen (\d+)", r.stderr):
        if int(m.group(2)) == n - 1:
            return m.group(1)
    sys.exit(f"screen {n} not found; ffmpeg lists:\n" + "\n".join(l for l in r.stderr.splitlines() if "Capture screen" in l))


def screen(outdir, n):
    if sys.platform == "darwin":
        dev = mac_screen_input(n)
        return ffmpeg_record(outdir, ["-f", "avfoundation", "-framerate", "30", "-capture_cursor", "1", "-pixel_format", "nv12",
                                      "-i", f"{dev}:none"], f"screen {n}")
    return ffmpeg_record(outdir, ["-f", "gdigrab", "-framerate", "30", "-draw_mouse", "1", "-i", "desktop"], "desktop")


def ffmpeg_record(outdir, input_args, label):
    """Runs ffmpeg until <outdir>/stop exists; writes window.mov and window_start_ms."""
    stop, out = os.path.join(outdir, "stop"), os.path.join(outdir, "window.mov")
    cmd = (["ffmpeg", "-hide_banner", "-loglevel", "error", "-y"] + input_args +
           ["-vf", "pad=ceil(iw/2)*2:ceil(ih/2)*2", "-c:v", "libx264", "-preset", "ultrafast", "-crf", "20",
            "-pix_fmt", "yuv420p", "-progress", "pipe:1", out])
    p = subprocess.Popen(cmd, stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True)
    state = {"started": False}

    def read_progress():
        # ffmpeg prints progress blocks; the first out_time_us tells how much was already captured.
        # Keep reading to the end, or the full pipe would stall ffmpeg.
        for line in p.stdout:
            if line.startswith("out_time_us=") and not state["started"]:
                try:
                    done_ms = int(line.split("=")[1]) // 1000
                except ValueError:
                    continue
                ms = now_ms() - max(done_ms, 0)
                with open(os.path.join(outdir, "window_start_ms"), "w") as f:
                    f.write(str(ms))
                print(f"recording started {ms}  ({label})", flush=True)
                state["started"] = True

    threading.Thread(target=read_progress, daemon=True).start()
    while p.poll() is None and not os.path.exists(stop):
        time.sleep(0.1)
    started = state["started"]
    if p.poll() is None:
        p.stdin.write("q")  # ffmpeg ends the file cleanly on "q"
        p.stdin.flush()
        p.wait(timeout=60)
    print("recording saved" if started else "recording failed")
    return 0 if started else 1


if __name__ == "__main__":
    a = sys.argv[1:]
    if len(a) >= 2 and a[1] == "--screen":
        sys.exit(screen(a[0], int(a[2]) if len(a) > 2 else 1))
    if sys.platform == "darwin":
        mac(a)
    elif sys.platform == "win32":
        sys.exit(windows(a))
    else:
        sys.exit("rec_window.py: macOS and Windows only")

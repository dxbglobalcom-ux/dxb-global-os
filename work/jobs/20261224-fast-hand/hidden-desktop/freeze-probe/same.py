"""Is the picture right? The producer paints the first 8 rows in one grey, the rest stays black."""
import subprocess, sys, threading, time
sys.path.insert(0, sys.argv[1]); import desktop
w, h = 3440, 1440
p = subprocess.Popen(["/tmp/fh-freeze/probe/producer", str(w), str(h), "30", "2"], stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, text=True)
class Op: width, height, node = w, h, int(p.stdout.readline())
class Win: now = ((None, "", ()), None, None, 0.0); known = threading.Event()
Win.known.set(); eye = desktop.ScreenEye(Op, Win, desktop.Sign()); eye.wait(); ok = n = 0; end = time.monotonic() + 4
while time.monotonic() < end:
    pic = eye.look().picture; n += 1
    top = {pic.getpixel((x, y)) for x in (0, 1, w // 2, w - 1) for y in (0, 7)}; low = pic.crop((0, 8, w, h)).getbbox()
    ok += pic.size == (w, h) and len(top) == 1 and len(set(next(iter(top)))) == 1 and low is None
    time.sleep(0.05)
eye.close(); p.kill(); print(sys.argv[1].rsplit("/", 1)[1], "pictures right:", ok, "of", n)

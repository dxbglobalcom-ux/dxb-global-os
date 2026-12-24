"""blind.py TOOL stop|kill: what the eye does when the screen's stream does not answer while it is opened again. The producer is
stopped (or killed), the stream asked for anew; prints how long the eye's thread stands and how long `close` takes (60 s at most)."""
import os, signal, subprocess, sys, threading, time
sys.path.insert(0, sys.argv[1]); import desktop
p = subprocess.Popen(["/tmp/fh-freeze/probe/producer", "640", "360", "30", "2"], stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, text=True)
class Op: width, height, node = 640, 360, int(p.stdout.readline())
class Win: now = ((None, "", ()), None, None, 0.0); known = threading.Event()
Win.known.set(); eye = desktop.ScreenEye(Op, Win, desktop.Sign()); eye.wait(); time.sleep(1)
inside = lambda: (f := sys._current_frames().get(eye._thread.ident)) and f"{f.f_code.co_name}:{f.f_lineno}"
os.kill(p.pid, signal.SIGSTOP if sys.argv[2] == "stop" else signal.SIGKILL); eye.restart(); began, last = time.monotonic(), None
while time.monotonic() - began < 40:
    if (at := inside()) != last and time.monotonic() - began > 0.5: print(f"{time.monotonic() - began:5.1f} s  the eye's thread at {at}", flush=True); last = at
    time.sleep(0.25)
threading.Thread(target=eye.close, daemon=True).start(); began = time.monotonic()
while eye._thread.is_alive() and time.monotonic() - began < 60: time.sleep(0.1)
print("closed after" if not eye._thread.is_alive() else "NOT closed after", round(time.monotonic() - began, 1), "s", flush=True); os._exit(0)

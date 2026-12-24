"""What the scene guard believes to be in front, and every change of it, for so many seconds (60).

  python3 -B front-watch.py [seconds]

Only reads accessibility, as a run does 20 times a second: no picture, no mouse, no key, no brain. While nobody touches the
machine every change it prints is a false one. `silent`: programs that did not answer; such a one is passed over, in front or not.
"""
from collections import Counter
import sys
import time

sys.path.insert(0, "/home/dxb/DxB Global OS/tools/fast-hand")
sys.dont_write_bytecode = True
from windows import Gio, Windows  # noqa: E402

windows, began, last, slowest, silent = Windows(Gio.bus_get_sync(Gio.BusType.SESSION)), time.monotonic(), None, 0, Counter()
read = 0.0
while time.monotonic() - began < float(sys.argv[1] if len(sys.argv) > 1 else 60):
    time.sleep(0.01)
    (front, place, title, missing), overview, _, at = windows.now
    if at == read:
        continue
    slowest, read = max(slowest, at - read if read else 0), at
    silent.update(missing)
    if (front, place, overview) != last:
        print(f"{at - began:7.2f}  {front!r} {place}  title {title[:40]!r}  overview {overview}  silent {list(missing)}", flush=True)
        last = front, place, overview
windows.close()
print(f"longest time between two readings {slowest:.2f} s; silent {dict(silent)}")

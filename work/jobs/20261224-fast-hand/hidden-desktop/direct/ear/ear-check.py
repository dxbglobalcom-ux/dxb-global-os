"""Point 11 of DIRECT.md 7.3: recordings played into the whole way, `Hearing` with the real `Machine`, `pw-record` and `ear.py`.

    own-sound.sh python3 ear-check.py card|processor <folder of voice-bench's recordings> [name ...]

Runs only in the room of `own-sound.sh`, where the only microphone is made up. `processor` makes the card look as if 3900 MiB were
free, so that the ear takes the way it takes then. The seconds are those from his letting go to the words."""
import json
import os
from pathlib import Path
import queue
import subprocess
import sys
import threading
import time
import wave

if not os.environ.get("FH_OWN_SOUND"):
    sys.exit("only inside own-sound.sh: elsewhere this would open his microphone")
where, folder, names = sys.argv[1], Path(sys.argv[2]), sys.argv[3:]
RUN = Path(os.environ["XDG_RUNTIME_DIR"])
free = subprocess.run(["nvidia-smi", "--query-gpu=memory.free", "--format=csv,noheader"], capture_output=True, text=True).stdout.strip()
if where == "processor":
    (RUN / "bin").mkdir()
    (RUN / "bin/nvidia-smi").write_text("#!/bin/sh\necho 3900\n")
    (RUN / "bin/nvidia-smi").chmod(0o755)
    os.environ["PATH"] = f"{RUN}/bin:{os.environ['PATH']}"
sys.path.insert(0, str(Path(__file__).resolve().parents[6] / "tools/fast-hand"))
import hearing

calls = queue.Queue()


class Clock:
    now = staticmethod(time.monotonic)

    def later(self, seconds, call):
        if seconds:
            timer = threading.Timer(seconds, calls.put, [call])
            timer.daemon = True
            timer.start()
        else:
            calls.put(call)


def go(seconds, until=lambda: False):
    end = time.monotonic() + seconds
    while (left := end - time.monotonic()) > 0 and not until():
        try:
            calls.get(timeout=min(left, 0.05))()
        except queue.Empty:
            pass


def record(id, name):
    levels, heard, opened = [], [], time.monotonic()
    ears.begin(id, lambda value: levels.append((time.monotonic() - opened, value)))
    player = name and subprocess.Popen(["pw-play", str(folder / f"{name}.wav")])
    go(120 if name else 2, lambda: name and player.poll() is not None)
    let_go = time.monotonic()
    ears.end(id, heard.append)
    back = time.monotonic() - let_go
    go(25, lambda: heard)
    seconds = time.monotonic() - let_go
    recorders = subprocess.run(["pgrep", "-c", "pw-record"], capture_output=True, text=True).stdout.strip()
    print(f"{name or 'silence'}: held {let_go - opened:.1f} s, words after {seconds:.2f} s, why {heard[0].why}\n"
          f"    said  {texts.get(name, '')}\n    heard {heard[0].text}\n"
          f"    end() back after {back * 1000:.1f} ms; first level after {levels[0][0]:.2f} s, {len(levels) / (let_go - opened):.1f} a second, "
          f"{min(v for _, v in levels):.2f} to {max(v for _, v in levels):.2f}; recorders still there: {recorders}")


texts = {one["f"]: one["text"] for one in json.loads((folder / "set.json").read_text())}
print(f"## {where}; free on the card before: {free}")
started = time.monotonic()
ears = hearing.Hearing(hearing.Machine(), Clock())
print("    the box waited", round((time.monotonic() - started) * 1000, 1), "ms for the ear to start")
for id, name in enumerate(names):
    record(id, name)
record(len(names), None)
print("the ear's own log:", (RUN / hearing.ear.LOG).read_text().split("\n"))
print("in the runtime folder:", sorted(path.name for path in RUN.iterdir()))

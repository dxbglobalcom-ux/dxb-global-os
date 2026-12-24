"""`fasthand.py` as a process with a made-up desktop that can freeze: a real run, no real mouse.

FAKE_DESKTOP, a JSON object, says how it behaves:
  open_s        the desktop needs this long to open
  sticks_at     {"call": [...], "how": "alone" | "whole", "nth": 1}: this call of the operator never comes back, and
                with "whole" it keeps the interpreter, so that every thread of the process stands still
  sticks_opening "alone": the desktop does not open
  front_hangs   true: accessibility never answers what the window in front asks
  sticks_closing "alone" | "whole": the same for the closing of the desktop
  eye_hangs     true: the eye on the screen came round once, at the opening, and never again
  no_guard      "off": a run without a guard; "broken": the guard ends at its start
  times         other values for the times in `sign`, `guard`, `hand`, `fasthand` and `asker`
Every call of the operator is written to calls.jsonl before it is made.
"""
import ctypes
import json
import os
from pathlib import Path
import sys
import threading
import time
import types

HERE = Path(__file__).resolve().parent
sys.path[:0] = [str(HERE.parent), str(HERE)]

import fasthand  # noqa: E402
import hand  # noqa: E402
from asking import Named  # noqa: E402
from eye import Look  # noqa: E402
from fakes import Clipboard, Eye, Namer, Operator  # noqa: E402
from harness import picture  # noqa: E402

PLAN = json.loads(os.environ["FAKE_DESKTOP"])


def stuck(how):
    if how == "whole":
        lock = ctypes.create_string_buffer(64)
        nobody_moves = ctypes.PyDLL(None).pthread_mutex_lock     # PyDLL: called with the interpreter held
        nobody_moves(lock)
        nobody_moves(lock)
    threading.Event().wait()


class Recorded(Operator):
    def __init__(self):
        super().__init__()
        self.after = self.made
        self.count = 0
        self.file = open(os.environ["FASTHAND_HOME"] + "/calls.jsonl", "a", buffering=1)

    def made(self, call):
        self.file.write(json.dumps([time.monotonic(), *call]) + "\n")
        plan = PLAN.get("sticks_at")
        if plan and plan["call"] == list(call):
            self.count += 1
            if self.count == plan.get("nth", 1):
                stuck(plan["how"])

    def stop(self):
        self._record("stop")


class SilentFront:
    """What the desktop knows of the front window, from a worker that never answers."""
    def __init__(self):
        import asker
        self._asker = asker.Asker()

    def dialog(self):
        return self._asker.ask(threading.Event().wait)


class Desktop:
    def __init__(self, reader, sign=None):
        if how := PLAN.get("sticks_opening"):
            stuck(how)
        time.sleep(PLAN.get("open_s", 0))
        op = Recorded()
        self.eye = Eye(Look(picture=picture(), front="files", overview=False, t=time.monotonic()))
        self.hand = hand.Hand(op, Clipboard(op), self.eye.screen, **({"sign": sign} if sign else {}))
        self.namer, self.search, self.front = Namer(Named), None, SilentFront() if PLAN.get("front_hangs") else None
        if PLAN.get("eye_hangs"):
            sign.seeing()

    def __enter__(self):
        return self

    def __exit__(self, *_):
        if how := PLAN.get("sticks_closing"):
            stuck(how)


def without_a_guard(how):
    import guard
    if how == "broken":
        guard.PROGRAM = "/nowhere/guard.py"
        guard.START_S = 1
    else:
        from sign import Sign
        guard.start = lambda log: Sign()


if __name__ == "__main__":
    sys.modules["desktop"] = types.SimpleNamespace(Desktop=Desktop)
    if PLAN.get("no_guard"):
        without_a_guard(PLAN["no_guard"])
    if PLAN.get("times"):
        import asker
        import guard
        import sign
        for name, seconds in PLAN["times"].items():
            setattr(next(module for module in (sign, guard, hand, fasthand, asker) if hasattr(module, name)), name, seconds)
    sys.exit(fasthand.main())

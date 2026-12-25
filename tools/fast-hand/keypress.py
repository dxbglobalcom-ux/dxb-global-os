"""Is this press of his key a new one, or the desktop's repeat of one he still holds down?

The desktop starts the key's command again and again while it is down: 0.5 s after the press, and then every 0.03 s (measured: 35
times in 1.5 s). Each is a process of its own, so what the one before it was stands in a file. A second press of his comes sooner
than the first repeat or later than all of them.
"""
import fcntl
import json
import os

import processes

FIRST_REPEAT_S = 0.4, 0.7   # after the press: the desktop's 0.5 s, and what the start of a process adds or takes
TICKS = os.sysconf("SC_CLK_TCK")


def is_a_repeat(note):
    """Of the process that asks, by the moment it was started. `note`: the file in which the last press stands."""
    began = processes.born(os.getpid()) / TICKS
    with open(os.open(note, os.O_RDWR | os.O_CREAT, 0o600), "r+") as kept:
        fcntl.flock(kept, fcntl.LOCK_EX)
        try:
            last, was_one = json.loads(kept.read())
        except (ValueError, TypeError):
            last, was_one = -FIRST_REPEAT_S[1], False
        soonest, latest = FIRST_REPEAT_S
        # On a busy machine a repeat that was started later can come here before this one (measured).
        repeat = (-latest if was_one else soonest) <= began - last < latest
        if repeat:
            began = max(began, last)
        kept.seek(0)
        kept.truncate()
        kept.write(json.dumps([began, repeat]))
    return repeat

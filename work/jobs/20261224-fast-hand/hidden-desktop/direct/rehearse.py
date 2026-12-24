"""Plays a scenario on the hidden desktop: the real client, eye and hand, and the tests' fake brain.

  inside.sh <base> python3 -B rehearse.py <scenario.py>

A scenario calls go(label, request, batches, ...), which prints the run's log and gives its rows back.
"""
import asyncio
import json
import os
from pathlib import Path
import signal
import subprocess
import sys
import threading
import time

TOOL = os.environ.get('FH_TOOL', '/home/dxb/DxB Global OS/tools/fast-hand')
sys.path[:0] = [TOOL, TOOL + "/tests"]
sys.dont_write_bytecode = True
assert os.environ.get("WAYLAND_DISPLAY") == "fh-0", "only on the hidden desktop"

from client import FastHand, Settings  # noqa: E402
from desktop import Desktop, core  # noqa: E402
from fake_brain import TOKEN, Brain  # noqa: E402
from names import Reader  # noqa: E402
from runlog import RunLog  # noqa: E402

H, Q = os.environ["HOME"], subprocess.DEVNULL
PROGRAMS = {"nautilus", "gnome-text-edit", "gnome-calculato", "chrome"}
SUPER, ESC, SHIFT, CTRL = 0xFFEB, 0xFF1B, 0xFFE1, 0xFFE3

# Another person's mouse and keyboard, kept for the whole program. The key and the move below matter: a
# headless desktop has no keyboard and no mouse until they are used once. Before that no window says it
# is active, and the first click of the run is lost, because the program under it has yet to notice the mouse.
keep = core.Operator()


def key(*syms):
    for sym in syms:
        keep._ks(sym, True)
        time.sleep(.04)
    for sym in reversed(syms):
        keep._ks(sym, False)
        time.sleep(.04)


def click(x, y, button="left"):
    keep.move(x, y)
    time.sleep(.2)
    keep.button(button, True)
    keep.button(button, False)
    time.sleep(.5)


def start(*command, wait=3):
    program = subprocess.Popen(command, stdout=Q, stderr=Q)
    time.sleep(wait)
    return program


def quiet_desktop():
    """No program's window, and the overview closed. Only programs of this desktop are ended,
    known by their home: programs of the same name on the real one are not touched."""
    for process in Path("/proc").iterdir():
        try:
            if ((process / "comm").read_text().strip() in PROGRAMS
                    and f"HOME={H}".encode() in (process / "environ").read_bytes().split(b"\0")):
                os.kill(int(process.name), signal.SIGKILL)
        except (OSError, ValueError):
            continue
    time.sleep(1.5)
    with Desktop(Reader(H)) as desktop:
        time.sleep(.3)
        if desktop.eye.look().overview:
            key(SUPER)
            time.sleep(1.2)


def go(label, request, batches, think=1.0, answers=(), approve=(), during=None, show=True, front=False, **settings):
    """One run with a fake brain that plays these batches of lines. `answers`: yes or no to the
    questions, in order; `during(desktop, fast_hand)` is called just before it starts; `front`: the run is told
    what the front window shows, as a real one is."""
    async def play(session):
        await session.state("active")
        for batch in batches:
            await asyncio.sleep(think)
            seq = session.latest
            for line in batch:
                command = session.command(line, seq)
                await session.send("computer.commands", cmds=[command])
                result = await session.result(command)
                if result["ok"] is not True:
                    if result["error"] != "stale_target":
                        await session.send("error", code="stopped", message=result["error"])
                        await session.state("stopped")
                        return
                    await session.newer(seq)
                    break
        await session.state("done")

    async def nothing_left(session):
        await session.state("active")
        await session.state("done")

    peer, path = Brain(play, nothing_left, nothing_left).start(), f"{H}/{label}.jsonl"
    if os.path.exists(path):
        os.unlink(path)

    def out(event):
        if event["ev"] == "question":
            print("   ASK", event["rule"], event["line"], "-", event["why"])
            if event["n"] <= len(answers):
                threading.Timer(.5, fast_hand.answer, (answers[event["n"] - 1], event["n"], event["run"])).start()

    with Desktop(Reader(H)) as desktop:
        fast_hand = FastHand(url=peer.url, token=TOKEN, eye=desktop.eye, hand=desktop.hand, namer=desktop.namer,
                             search=desktop.search, front=desktop.front if front else None, log=RunLog(path), out=out, approve=frozenset(approve),
                             settings=Settings(**{"ask_timeout_s": 5, **settings}))
        if during:
            during(desktop, fast_hand)
        result = fast_hand.run(request)
        time.sleep(.3)
        desktop.eye.look().picture.save(f"{H}/{label}.png")
    peer.close()
    rows = [json.loads(row) for row in open(path)]
    if show:
        print("==", label, result)
        for row in rows:
            if row["ev"] not in ("frame", "request", "session"):
                print(f"  {row['m'] - rows[0]['m']:6.2f}",
                      {name: value for name, value in row.items() if name not in ("t", "m", "cmd_id", "run")})
    return rows


def outcomes(rows):
    return [row["outcome"] for row in rows if row["ev"] == "step"]


key(SHIFT)
keep.move(1700, 1200)
time.sleep(.3)

if __name__ == "__main__":
    exec(open(sys.argv[1]).read())

"""The checks after the second audit, with the tests' brain: no model turn. The sentences with the real brain are finishing.py's and finishing2.py's.

  walled.sh run <base> python3 -B audit2.py [unread stopped twin changed elsewhere moved overview]      all of them without a name

unread, stopped: a window that asks and cannot be read (its reading cut short; its program standing still), Return is asked.
twin: another program's window that looks the same comes to the front, a key is refused. changed: the file the run wrote is changed by
somebody else, ctrl+s is asked. elsewhere: the window stands in wrong/reports for right/reports. moved: the focus moves while a question
stands. overview: what is known of the overview's search while a program is opened.
"""
from collections import Counter
import os
from pathlib import Path
import signal
import subprocess
import sys
import threading
import time

from finishing import BENCH, HOME, fresh
from rehearse import CTRL, ESC, go, key, outcomes, quiet_desktop, start
import filewindow
import frontwindow

TAB, ALT = 0xFF09, 0xFFE9
BOTH = ("return", "unnamed")
HERE = Path(__file__).parent
results = {}


def report(name, ok, rows, *more):
    asked = [(row["rule"], row["why"]) for row in rows if row["ev"] == "question"]
    refused = [row["why"] for row in rows if row["ev"] == "scene"]
    results[name] = ok
    print("ok    " if ok else "NOT OK", name, "asked", asked, "refused", refused, outcomes(rows), *more, flush=True)
    return asked, refused


def typed(text):
    for letter in text:
        key(ord(letter))


def editor(*what, wait=3):
    subprocess.run(["gapplication", "launch", "org.gnome.TextEditor", *what])
    time.sleep(wait)


def save_changes():
    """The text editor asks `Save Changes?`, the focus on `Discard`."""
    fresh()
    editor()
    typed("not saved yet")
    key(CTRL, ord("w"))
    time.sleep(1)
    key(TAB)
    time.sleep(.4)


def pid(comm):
    for process in Path("/proc").iterdir():
        try:
            if (process / "comm").read_text().strip() == comm and f"HOME={HOME}".encode() in (process / "environ").read_bytes().split(b"\0"):
                return int(process.name)
        except (OSError, ValueError):
            continue


def asked_and_nothing_pressed(name, rows):
    report(name, [row["rule"] for row in rows if row["ev"] == "question"] == [2] and outcomes(rows) == [], rows)


def unread():
    save_changes()
    frontwindow.READING_S = 0
    try:
        asked_and_nothing_pressed("unread", go("unread", "bak", [["press return"]], answers=(False,), approve=BOTH, front=True, show=False))
    finally:
        frontwindow.READING_S = 1


def stopped():
    save_changes()
    os.kill(pid("gnome-text-edit"), signal.SIGSTOP)     # `quiet_desktop` ends it
    asked_and_nothing_pressed("stopped", go("stopped", "bak", [["press return"]], answers=(False,), approve=BOTH, front=True, show=False))


def twin():
    fresh()
    twins = [start("python3", HERE / "twin-window.py", f"org.dxb.twin{n}", wait=2) for n in (1, 2)]
    for label, during in (("twin", lambda *_: threading.Timer(2.5, key, (ALT, TAB)).start()), ("twin-stays", None)):
        rows = go(label, "yaz", [["wait 4000", 'type "abc"']], during=during, approve=BOTH, front=True, show=False)
        fronts = [(row["before"], row["after"]) for row in rows if row["ev"] == "scene"]
        wanted = (["acknowledged", "refused"], ["front"]) if during else (["acknowledged", "carried"], [])
        report(label, (outcomes(rows), [row["why"] for row in rows if row["ev"] == "scene"]) == wanted, rows, fronts)
    for program in twins:
        program.kill()


def changed():
    file = BENCH / "not.txt"
    fresh()
    editor()

    def by_somebody_else(*_):
        def change():
            while not file.exists() or time.time() - file.stat().st_mtime < 4:
                time.sleep(.1)
            file.write_text("somebody else's\n")
        threading.Thread(target=change, daemon=True).start()
    rows = go("changed", "yaz ve kaydet", [['type "one"', "press ctrl+s"], [f'type "{file}"', "press return"], ['type " two"', "press ctrl+s"],
                                           ["wait 7000"], ['type " three"', "press ctrl+s"]],
              during=by_somebody_else, answers=(False,), approve=BOTH, front=True, show=False)
    asked = [row for row in rows if row["ev"] == "question"]
    report("changed", len(asked) == 1 and asked[0]["rule"] == 2 and str(file) in asked[0]["why"] and outcomes(rows).count("carried") >= 6
           and file.read_text() == "somebody else's\n", rows, repr(file.read_text()))


def elsewhere():
    fresh()
    for name in ("right", "wrong"):
        (BENCH / name / "reports").mkdir(parents=True, exist_ok=True)
    editor()
    file, write = BENCH / "right/reports/not.txt", filewindow._type
    filewindow._type = lambda text: write(text.replace("/right/", "/wrong/"))
    try:
        rows = go("elsewhere", "yaz ve kaydet", [['type "one"', "press ctrl+s"], [f'type "{file}"', "press return", f'done "saved {file}"']],
                  approve=BOTH, front=True, show=False)
    finally:
        filewindow._type = write
    shown = [row["shown"] for row in rows if row["ev"] == "file_window"]
    report("elsewhere", shown == [False] and [row["why"] for row in rows if row["ev"] == "scene"] == ["file_window"]
           and not list(BENCH.rglob("*.txt")), rows, "shown", shown, "on the disk", list(BENCH.rglob("*.txt")))


def moved():
    save_changes()
    rows = go("moved", "bak", [["press return"]], answers=(True,), approve=BOTH, front=True, show=False,
              during=lambda desktop, fast_hand: threading.Thread(target=moves, args=(fast_hand,), daemon=True).start())
    report("moved", [row["why"] for row in rows if row["ev"] == "scene"] == ["question"] and outcomes(rows) == ["refused"], rows)


def moves(fast_hand):
    while fast_hand.question is None:
        time.sleep(.01)
    key(TAB)


def overview():
    fresh()
    seen = Counter()

    def watch(desktop, _):
        def look():
            while desktop.eye._thread.is_alive():
                now = desktop.eye.look()
                if now.overview:
                    seen[now.searching] += 1
                time.sleep(.02)
        threading.Thread(target=look, daemon=True).start()
    rows = go("overview", "aç", [['open "Text Editor"'], ["wait 1000"], ['open "Calculator"']], during=watch, approve=BOTH, front=True, show=False)
    report("overview", "refused" not in outcomes(rows), rows, "searching", dict(seen))


if __name__ == "__main__":
    quiet_desktop()
    for name in sys.argv[1:] or ["unread", "stopped", "twin", "changed", "elsewhere", "moved", "overview"]:
        globals()[name]()
        key(ESC)
        quiet_desktop()
    print(f"{sum(results.values())} of {len(results)}")

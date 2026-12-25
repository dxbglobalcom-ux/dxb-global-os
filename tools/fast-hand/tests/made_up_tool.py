#!/usr/bin/env python3
"""A program that behaves towards the box as `fasthand.py` does by DIRECT.md 6, and touches no screen.

$MADE_UP is a folder: `play.json` says what a run does, step by step; every call is noted in `calls.jsonl`, a choice of the brain in `brain`.
How it is found and stopped is the real program's own way: its door in $FASTHAND_HOME, its note there, the lock.
Steps: {"begin": true} · {"sleep": s} · {"ask": about, "for": s} asks and waits: a yes goes on, all else ends the run · {"clear": box} ·
{"deaf": true} neither SIGTERM nor its door stops it from here on · {"mute": true} what is sent to its door gets no reply ·
{"after_exit": event, "in": s} a child of ours prints it when we are gone · {"say": event} prints it · {"end": fields} · {"exit": code}
A first step {"stuck": s}: so long it stands still before anybody can find it.
"""
import json
import os
from pathlib import Path
import signal
import sys
import threading
import time

sys.path.insert(0, str(Path(os.path.realpath(__file__)).parents[1]))
import control  # noqa: E402
import guard  # noqa: E402
import locks  # noqa: E402

FOLDER, HOME = Path(os.environ["MADE_UP"]), Path(os.environ["FASTHAND_HOME"])
RUN = f"20261225-101500-{os.getpid()}"
MODELS = [{"name": "gpt-6.1-terra", "levels": ["low", "medium", "high"]}, {"name": "gpt-6.3-astra", "levels": ["low", "medium", "high"]},
          {"name": "gpt-6.2-sol", "levels": ["low", "medium"]}]


def note(**what):
    with open(FOLDER / "calls.jsonl", "a") as out:
        out.write(json.dumps({"m": time.monotonic(), "pid": os.getpid(), "home": str(HOME), **what}) + "\n")


def tell(ev, **fields):
    print(json.dumps({"t": time.time(), "m": time.monotonic(), "ev": ev, "run": RUN, **fields}, ensure_ascii=False), flush=True)


def end(outcome, code=None, exit_code=2, **more):
    try:
        tell("end", **{"outcome": outcome, "code": code, "exit_code": exit_code, "message": "", "seconds": round(time.monotonic() - BEGAN, 1),
                       "carried": 0, "cut": 0, "typed": 0, "seen": 0, "unseen": [], "saved": [], "model": None, "effort": None, **more})
    finally:        # also when the box has died and nobody reads
        os._exit(exit_code)


class Run:
    """What the door of `control.py` speaks to: one question at a time."""

    def __init__(self, key):
        self._key, self._open, self._until, self.word = key, None, 0, None
        self.mute = self.deaf = False
        self.closed = threading.Event()

    def ask(self, n, about, seconds):
        self._open, self._until, self.word = n, time.monotonic() + seconds, None
        self.closed.clear()
        since = time.monotonic()
        tell("question", n=n, about=about, rule=4, line="press return", why="it could send", until=self._until)
        self.closed.wait(seconds)
        time.sleep(0.02)        # its reply goes first, then we go on, and perhaps end
        self._open, word = None, self.word or "silence"
        tell("answer", n=n, answer=word, seconds=time.monotonic() - since)
        if word != "yes":
            end("no", word, carried=n)

    def answer(self, approved, number=None, run=None, key=None):
        taken = self._open is not None and (number, run, key) == (self._open, RUN, self._key) and time.monotonic() < self._until
        note(verb="socket", request={"verb": "answer", "approved": approved, "number": number, "run": run}, key_is_right=key == self._key,
             reply=taken)
        if taken:
            self._open, self.word = None, "yes" if approved else "no"
            self.closed.set()
        if self.mute:
            time.sleep(60)
        return taken

    def status(self):
        return {"run": RUN, "question": self._open and {"n": self._open}}

    def stop(self):
        if self.deaf:
            time.sleep(60)
        threading.Timer(0.02, end, ["stopped"], {"carried": 1, "cut": 1}).start()
        return True


def run(argv):
    given = json.loads(sys.stdin.readline())
    lock = Path(os.environ["XDG_RUNTIME_DIR"]) / "dxb-fast-hand.lock"
    play = json.loads((FOLDER / "play.json").read_text())
    try:
        with locks.handed_over(lock, given["lock"]):
            note(verb="run", argv=argv, mark=given["mark"], key_length=len(given["key"]), stdin_closed=sys.stdin.read() == "", lock_is_right=True,
                 own_session=os.getsid(0) == os.getpid())
            if play and "stuck" in play[0]:
                signal.signal(signal.SIGTERM, signal.SIG_IGN)
                time.sleep(play[0]["stuck"])
            HOME.mkdir(exist_ok=True)
            log = FOLDER / f"{RUN}.jsonl"
            log.touch()
            it = Run(given["key"])
            signal.signal(signal.SIGTERM, lambda *_: it.stop())
            with guard.at_work(HOME, log):
                door = control.serve_control(it, HOME / "control.sock")
                go(it, play)
                door.close()
    except (locks.NotThisLock, locks.Taken):
        note(verb="run", argv=argv, lock_is_right=False)
        end("error", "arguments", 3)


def go(it, play):
    asked = 0
    for step in play:
        if "sleep" in step:
            time.sleep(step["sleep"])
        elif "begin" in step:
            tell("begin", model="gpt-6.1-terra", effort="low", socket=str(HOME / "control.sock"), log=str(FOLDER / f"{RUN}.jsonl"))
        elif "ask" in step:
            asked += 1
            it.ask(asked, step["ask"], step["for"])
        elif "clear" in step:
            tell("clear", box=step["clear"])
        elif "say" in step:
            tell(**step["say"])
        elif "deaf" in step:
            it.deaf = True
            signal.signal(signal.SIGTERM, signal.SIG_IGN)
        elif "mute" in step:
            it.mute = True
        elif "after_exit" in step:
            if os.fork() == 0:
                time.sleep(step["in"])
                tell("end", **step["after_exit"])
                os._exit(0)
        elif "exit" in step:
            os._exit(step["exit"])
        elif "end" in step:
            end(**step["end"])


def stop():
    """As `fasthand.py stop` does it."""
    at_work = guard.running(HOME)
    answer = control.call_control(HOME / "control.sock", "stop", patience=0.5)
    if at_work:
        at_work.see_it_stop(answer)
    return 0 if at_work or answer else 1


def chosen():
    try:
        return json.loads((FOLDER / "brain").read_text())
    except FileNotFoundError:
        return {"model": "gpt-6.1-terra", "effort": "low"}


def main(argv):
    if argv[0] == "run":
        return run(argv)
    note(verb=argv[0], argv=argv)
    if argv[0] == "stop":
        return stop()
    if argv[0] == "status":
        print(json.dumps(control.call_control(HOME / "control.sock", "status") or {"run": None, "question": None}))
    if argv[0] == "brains":
        print(json.dumps({"known": True, "models": MODELS, "chosen": chosen()}))
    if argv[0] == "choose":
        if argv[2] == "high":
            print("the plan does not offer it", file=sys.stderr)
            return 3
        (FOLDER / "brain").write_text(json.dumps({"model": argv[1], "effort": argv[2]}))
    return 0


if __name__ == "__main__":
    BEGAN = time.monotonic()
    sys.exit(main(sys.argv[1:]))

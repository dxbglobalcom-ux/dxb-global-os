#!/usr/bin/env python3
"""A program that behaves towards the box as `fasthand.py` does by DIRECT.md 6, and touches no screen.

$MADE_UP is a folder: `play.json` says what a run does, step by step; every call is noted in `calls.jsonl`.
Steps: {"sleep": s} · {"say": event} prints it · {"ask": about, "for": s} asks and waits: a yes goes on, all else ends the run ·
{"clear": box} · {"deaf": true} SIGTERM does nothing from here on · {"mute": true} answers over the socket get no reply ·
{"after_exit": event, "in": s} a child of ours prints it when we are gone · {"exit": code}
"""
import fcntl
import json
import os
from pathlib import Path
import signal
import socket
import sys
import threading
import time

FOLDER = Path(os.environ["MADE_UP"])
RUN = f"20261225-101500-{os.getpid()}"
MODELS = [{"name": "gpt-6.1-terra", "levels": ["low", "medium", "high"]}, {"name": "gpt-6.3-astra", "levels": ["low", "medium", "high"]},
          {"name": "gpt-6.2-sol", "levels": ["low", "medium"]}]


def note(**what):
    with open(FOLDER / "calls.jsonl", "a") as out:
        out.write(json.dumps({"m": time.monotonic(), "pid": os.getpid(), "home": os.environ.get("FASTHAND_HOME"), **what}) + "\n")


def tell(ev, **fields):
    print(json.dumps({"t": time.time(), "m": time.monotonic(), "ev": ev, "run": RUN, **fields}, ensure_ascii=False), flush=True)


def end(outcome, code=None, exit_code=2, **more):
    tell("end", **{"outcome": outcome, "code": code, "exit_code": exit_code, "message": "", "seconds": round(time.monotonic() - BEGAN, 1),
                   "carried": 0, "cut": 0, "typed": 0, "seen": 0, "unseen": [], "saved": [], "model": None, "effort": None, **more})
    os._exit(exit_code)


class Door:
    """The control socket: one question at a time."""

    def __init__(self, key):
        self.key, self.open, self.word, self.mute = key, None, None, False
        self.closed = threading.Event()
        self.path = str(FOLDER / f"{os.getpid()}.sock")
        self._socket = socket.socket(socket.AF_UNIX)
        self._socket.bind(self.path)
        self._socket.listen()
        threading.Thread(target=self._serve, daemon=True).start()

    def _serve(self):
        while True:
            link, _ = self._socket.accept()
            with link:
                request = json.loads(link.makefile().readline())
                reply = self._answer(request)
                note(verb="socket", request={k: v for k, v in request.items() if k != "key"}, key_is_right=request.get("key") == self.key, reply=reply)
                if not self.mute:
                    link.sendall(json.dumps(reply).encode() + b"\n")
                if reply:
                    self.closed.set()       # only now does the run go on, and perhaps end

    def _answer(self, request):
        if request["verb"] != "answer" or self.open is None:
            return False
        if (request.get("number"), request.get("run"), request.get("key")) != (self.open, RUN, self.key):
            return False
        self.open, self.word = None, "yes" if request["approved"] else "no"
        return True


def ask(door, n, about, seconds):
    door.open, door.word = n, None
    door.closed.clear()
    since = time.monotonic()
    tell("question", n=n, about=about, rule=4, line="press return", why="it could send", until=since + seconds)
    door.closed.wait(seconds)
    door.open, word = None, door.word or "silence"
    tell("answer", n=n, answer=word, seconds=time.monotonic() - since)
    if word != "yes":
        end("no", word, carried=n)


def run(argv):
    signal.signal(signal.SIGTERM, lambda *_: end("stopped", carried=1, cut=1))
    given = json.loads(sys.stdin.readline())
    lock = Path(os.environ["XDG_RUNTIME_DIR"]) / "dxb-fast-hand.lock"
    try:
        fcntl.flock(given["lock"], fcntl.LOCK_EX | fcntl.LOCK_NB)
        same = os.fstat(given["lock"]).st_ino == lock.stat().st_ino
    except OSError:
        same = False
    note(verb="run", argv=argv, mark=given["mark"], key_length=len(given["key"]), stdin_closed=sys.stdin.read() == "", lock_is_right=same,
         own_session=os.getsid(0) == os.getpid())
    door, asked = Door(given["key"]), 0
    for step in json.loads((FOLDER / "play.json").read_text()):
        if "sleep" in step:
            time.sleep(step["sleep"])
        elif "begin" in step:
            tell("begin", model="gpt-6.1-terra", effort="low", socket=door.path, log=str(FOLDER / "log"))
        elif "ask" in step:
            asked += 1
            ask(door, asked, step["ask"], step["for"])
        elif "clear" in step:
            tell("clear", box=step["clear"])
        elif "deaf" in step:
            signal.signal(signal.SIGTERM, signal.SIG_IGN)
        elif "mute" in step:
            door.mute = True
        elif "after_exit" in step:
            if os.fork() == 0:
                time.sleep(step["in"])
                tell("end", **step["after_exit"])
                os._exit(0)
        elif "exit" in step:
            os._exit(step["exit"])
        elif "end" in step:
            end(**step["end"])


def main(argv):
    if argv[0] == "run":
        return run(argv)
    note(verb=argv[0], argv=argv)
    if argv[0] == "brains":
        print(json.dumps({"known": True, "models": MODELS, "chosen": {"model": "gpt-6.1-terra", "effort": "low"}}))
    if argv[0] == "choose" and argv[2] == "high":
        print("the plan does not offer it", file=sys.stderr)
        return 3
    if argv[0] == "stop":
        for call in map(json.loads, (FOLDER / "calls.jsonl").read_text().splitlines()):
            if call["verb"] == "run" and call["home"] == os.environ.get("FASTHAND_HOME"):
                try:
                    os.kill(call["pid"], signal.SIGKILL)
                except ProcessLookupError:
                    pass
    return 0


if __name__ == "__main__":
    BEGAN = time.monotonic()
    sys.exit(main(sys.argv[1:]))

#!/usr/bin/env python3
"""The command bound to his key.

  direct.py [--lang tr|en]

The first press takes the desktop and opens the box; this process then stays until its last line has gone. Every further press
is a new process that hands the press to that one and ends; a key held down is one press (`keypress`). What the presses mean stands in `talk`; here is what `talk` is handed:
one thread for everything, the lock on the desktop, and `fasthand.py` as a program of its own.
"""
import argparse
import ast
import fcntl
from functools import partial
import heapq
import itertools
import json
import os
from pathlib import Path
import queue
import secrets
import signal
import socket
import subprocess
import sys
import threading
import time

from face import Face
from hearing import Hearing, Machine
from keypress import is_a_repeat
from peers import LOCK, holder_of, lives
from talk import Talk
import telling

TOOL = [sys.executable, "-B", str(Path(__file__).with_name("fasthand.py"))]
DOOR = "dxb-fast-hand-box.sock"         # all of these in $XDG_RUNTIME_DIR
LOG = "dxb-fast-hand-box.log"           # what the running tool complains about
PRESSED = "dxb-fast-hand-pressed"       # when his key was last pressed

PASSED_ON_S = 1         # the box that has the desktop takes a press within this long, or it is stuck
ON_ITS_WAY_S = 0.1      # and has so much less for it: its answer is to be back in time
NOTED_S = 0.3           # whoever has just taken the lock has written its name into it by then
ANSWERED_S = 5
STOPPED_S = 3           # a run that was told to stop is gone by then
ENDED_S = 0.5           # and by then one that `fasthand.py stop` has ended
LAST_WORDS_S = 2        # after a run's process its guard may still have something to say


class Loop:
    """Everything the box is told and does, one after the other, on the thread that calls `run`."""

    def __init__(self):
        self._due = []
        self._order = itertools.count()
        self._changed = threading.Condition()

    now = staticmethod(time.monotonic)

    def later(self, seconds, call):
        """From any thread."""
        with self._changed:
            heapq.heappush(self._due, (self.now() + seconds, next(self._order), call))
            self._changed.notify()

    def deliver(self, call):
        self.later(0, call)

    def run(self, done):
        while not done():
            self._next()()

    def _next(self):
        with self._changed:
            while not self._due or self._due[0][0] > self.now():
                self._changed.wait(self._due[0][0] - self.now() if self._due else None)
            return heapq.heappop(self._due)[2]


# --- who has the desktop ------------------------------------------------------------------------------
class Desktop:
    """The lock that one box or one session's run holds, and the door by which a press reaches the box that has it."""

    def __init__(self, folder, home, loop, stop):
        """`stop(home)` ends the run of that home."""
        self._lock_file, self._door_file, self._home, self._loop, self.stop = folder / LOCK, folder / DOOR, home, loop, stop
        self.lock = None        # the descriptor, while we have it
        self._door = None
        self._answered = threading.Event()      # whoever has handed us the last press knows that we have it
        self._answered.set()
        self.on_press = None

    def take(self):
        if self.lock is not None:
            return True
        lock = os.open(self._lock_file, os.O_RDWR | os.O_CREAT, 0o600)
        try:
            fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        except BlockingIOError:
            os.close(lock)
            return False
        os.ftruncate(lock, 0)
        os.pwrite(lock, json.dumps({"who": "box", "pid": os.getpid(), "home": str(self._home)}).encode() + b"\n", 0)
        self.lock = lock
        self._open_the_door()
        return True

    def free(self):
        self._answered.wait(PASSED_ON_S)        # else the press that has closed the box would open the next one
        self._door_file.unlink(missing_ok=True)
        self._door.close()
        os.close(self.lock)
        self.lock = None

    def who(self):
        """What the one who has it has written down; `None` when it has written nothing yet, or has ended and left the lock to another."""
        until = time.monotonic() + NOTED_S
        while time.monotonic() < until and (holder := holder_of(self._lock_file)) and lives(holder):
            try:
                noted = dict(json.loads(self._lock_file.read_text()))
                if noted["pid"] == holder:      # else it is still the line of the one before
                    return noted
            except (OSError, ValueError, TypeError, KeyError):
                pass
            time.sleep(0.01)
        return None

    def pass_on(self):
        """Hand our press to the box that has the desktop; whether it has taken it. One it has not taken by then it drops."""
        until = time.monotonic() + PASSED_ON_S
        while (left := until - time.monotonic()) > 0:
            try:
                return _exchange(self._door_file, {"verb": "press", "until": until - ON_ITS_WAY_S}, left) is True
            except (ConnectionError, FileNotFoundError):    # it is just coming, or just going
                time.sleep(0.02)
        return False

    def _open_the_door(self):
        self._door = socket.socket(socket.AF_UNIX)
        os.fchmod(self._door.fileno(), 0o600)       # before bind: the file is never open to others
        self._door_file.unlink(missing_ok=True)
        self._door.bind(os.fspath(self._door_file))
        self._door.listen()
        threading.Thread(target=self._listen, args=(self._door,), name="fast-hand-box-door", daemon=True).start()

    def _listen(self, door):
        while True:
            try:
                link, _ = door.accept()
            except OSError:
                return      # `free` has closed it
            with link:
                link.settimeout(PASSED_ON_S)
                try:
                    asked = json.loads(link.makefile().readline())
                    if asked["verb"] == "press" and self._press(asked["until"]):
                        link.sendall(b"true\n")
                except (OSError, ValueError, KeyError, TypeError):
                    pass
                finally:
                    self._answered.set()

    def _press(self, until):
        """On the box's own thread; whether that got to it in time. If not, it never comes to it."""
        settled, taken = threading.Lock(), threading.Event()       # who gets the lock says what becomes of the press

        def press():
            if settled.acquire(blocking=False):
                self._answered.clear()
                taken.set()
                self.on_press()
        self._loop.deliver(press)
        return taken.wait(min(until - time.monotonic(), PASSED_ON_S)) or not settled.acquire(blocking=False)


# --- the tool, a program of its own -----------------------------------------------------------------------
class Tool:
    """`fasthand.py`, as DIRECT.md 6 describes it. What it answers comes on the loop."""

    def __init__(self, folder, home, loop):
        self._log, self._home, self._loop = folder / LOG, home, loop
        self._asked = queue.SimpleQueue()       # one after the other: of two choices the later one is to stay
        threading.Thread(target=self._ask, name="fast-hand-ask", daemon=True).start()
        self.running = None

    def start(self, sentence, brain, mark, lock, on_event, on_exit):
        self.running = Running(self, sentence, brain, mark, lock, self._loop, on_event, on_exit)
        return self.running

    def stop(self, home=None):
        """End the run of that home, however stuck it is."""
        subprocess.run([*TOOL, "stop"], stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
                       env=self._env(home or self._home))

    def known(self, then):
        def tell(done):
            try:
                told = json.loads(done.stdout)
            except ValueError:
                told = {"known": False}
            then(told)
        self._asked.put((tell, ["brains"]))

    def choose(self, model, level, then):
        self._asked.put((lambda done: then(None if done.returncode == 0 else done.stderr.strip() or f"exit {done.returncode}"),
                         ["choose", model, level]))

    def popen(self, *arguments, **how):
        with open(self._log, "wb") as log:
            return subprocess.Popen([*TOOL, *arguments], stderr=log, env=self._env(self._home), **how)

    def _ask(self):
        while True:
            then, arguments = self._asked.get()
            try:
                done = subprocess.run([*TOOL, *arguments], stdin=subprocess.DEVNULL, capture_output=True, text=True, env=self._env(self._home),
                                      timeout=ANSWERED_S)
            except subprocess.TimeoutExpired as late:
                done = subprocess.CompletedProcess(late.cmd, 1, "", str(late))
            self._loop.deliver(partial(then, done))

    @staticmethod
    def _env(home):
        return {**os.environ, "FASTHAND_HOME": str(home)}


class Running:
    """One run of the tool."""

    def __init__(self, tool, sentence, brain, mark, lock, loop, on_event, on_exit):
        self._tool, self._loop = tool, loop
        self._key = secrets.token_hex(32)
        self._begin = None      # its `begin` event: where it can be answered
        choice = ["--model", brain[0], "--effort", brain[1]] if brain else []
        # A sentence that begins with a dash would be read as an option.
        self._process = tool.popen("run", " " + sentence if sentence.startswith("-") else sentence, "--approve", "return",
                                   "--approve", "unnamed", "--direct", *choice,
                                   stdin=subprocess.PIPE, stdout=subprocess.PIPE, pass_fds=(lock,), start_new_session=True)
        reader = threading.Thread(target=self._read, args=(on_event,), name="fast-hand-run", daemon=True)
        reader.start()
        threading.Thread(target=self._wait, args=(reader, on_exit), name="fast-hand-exit", daemon=True).start()
        try:
            with self._process.stdin as secret:
                secret.write(json.dumps({"key": self._key, "mark": mark, "lock": lock}).encode() + b"\n")
        except BrokenPipeError:
            pass        # it is gone already: `_wait` tells

    def answer(self, approved, n, on_reply):
        def ask():
            try:
                reply = _exchange(self._begin["socket"], {"verb": "answer", "approved": approved, "number": n,
                                                          "run": self._begin["run"], "key": self._key}, ANSWERED_S)
            except OSError:
                reply = None
            self._loop.deliver(lambda: on_reply(reply if isinstance(reply, bool) else None))
        threading.Thread(target=ask, name="fast-hand-answer", daemon=True).start()

    def stop(self):
        """It is gone soon after, whatever it takes; also when we end meanwhile."""
        def end():
            self._process.terminate()
            try:
                self._process.wait(STOPPED_S)
            except subprocess.TimeoutExpired:
                self._tool.stop()
                try:
                    self._process.wait(ENDED_S)
                except subprocess.TimeoutExpired:       # so early that `stop` does not find it: it has pressed nothing yet
                    self._process.kill()
        if self._process.poll() is None:
            threading.Thread(target=end, name="fast-hand-stop").start()

    def _read(self, on_event):
        with self._process.stdout as lines:
            for line in lines:
                try:
                    event = json.loads(line)
                    name = event["ev"]
                except (ValueError, KeyError, TypeError):
                    continue
                if name == "begin":
                    self._begin = event
                self._loop.deliver(lambda event=event: on_event(event))

    def _wait(self, reader, on_exit):
        self._process.wait()
        reader.join(LAST_WORDS_S)
        self._loop.deliver(on_exit)


def _exchange(path, request, patience):
    """One JSON line there, one back; `None` when it breaks off or takes longer. `OSError` when nobody is there."""
    with socket.socket(socket.AF_UNIX) as link:
        link.settimeout(patience)
        link.connect(os.fspath(path))
        try:
            link.sendall(json.dumps(request).encode() + b"\n")
            return json.loads(link.makefile().readline())
        except (OSError, ValueError):
            return None


# --- his key, by the name it has for him ---------------------------------------------------------------------
KEYS = "org.gnome.settings-daemon.plugins.media-keys"


def key_name(lang):
    """How the key that starts this program is called, or `""` when the desktop does not say."""
    def setting(schema, name):
        return ast.literal_eval(subprocess.run(["gsettings", "get", schema, name], capture_output=True, text=True,
                                               timeout=2).stdout.strip().removeprefix("@as "))
    try:
        for path in setting(KEYS, "custom-keybindings"):
            if Path(__file__).name in setting(f"{KEYS}.custom-keybinding:{path}", "command"):
                *held, key = setting(f"{KEYS}.custom-keybinding:{path}", "binding").replace("<", "").replace(">", " ").split()
                names = {"control": "ctrl", "primary": "ctrl", "page_up": "pageup", "page_down": "pagedown", "delete": "forwarddelete"}
                return telling.keys([names.get(name.lower(), name.lower()) for name in (*held, key)], lang)
    except (OSError, ValueError, SyntaxError, subprocess.TimeoutExpired):
        pass
    return ""


def main(argv=None):
    parser = argparse.ArgumentParser(prog="direct.py", description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--lang", choices=("tr", "en"), default="tr")
    lang = parser.parse_args(argv).lang
    for sign in (signal.SIGTERM, signal.SIGHUP):
        signal.signal(sign, lambda *_: sys.exit(1))
    folder = Path(os.environ["XDG_RUNTIME_DIR"])
    if is_a_repeat(folder / PRESSED):
        return      # he only holds the key: its press has done what it does
    home = Path(os.environ.get("FASTHAND_HOME") or Path.home() / ".local/share/dxb/fast-hand")
    loop = Loop()
    tool = Tool(folder, home, loop)
    desktop = Desktop(folder, home, loop, tool.stop)
    face = Face(lang, deliver=loop.deliver)
    ear = Hearing(Machine(), loop)

    def start(sentence, brain, on_event, on_exit):
        return tool.start(sentence, brain, face.mark, desktop.lock, on_event, on_exit)

    def name_the_key():
        name = key_name(lang)
        loop.deliver(lambda: face.stop_with(name))
    talk = Talk(face, start, ear, loop, desktop, lang, tool)
    desktop.on_press = talk.pressed
    try:
        talk.pressed()
        threading.Thread(target=name_the_key, name="fast-hand-key", daemon=True).start()
        loop.run(lambda: talk.at_rest)
    finally:
        ear.cancel()
        if tool.running:
            tool.running.stop()
        face.close()


if __name__ == "__main__":
    main()

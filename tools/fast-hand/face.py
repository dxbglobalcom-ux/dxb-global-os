"""What he sees of the fast hand: the box he asks in, the sign that the hand works, a question, the closing line.

`Face` speaks to the process that has the windows (`facewindows.py`), and starts it when it is not there. It decides nothing: what
he does it hands on, and a window goes when it is told to.
"""
import json
import os
from pathlib import Path
import secrets
import socket
import subprocess
import sys
import threading
import time

import peers

WINDOWS = Path(__file__).resolve().with_name("facewindows.py")
SOCKET = "dxb-fast-hand-face.sock"      # in $XDG_RUNTIME_DIR
LOG = "dxb-fast-hand-face.log"          # beside it: what the process of the windows complains about
UP_S = 10                               # a cold start takes 1 to 2 s (measured)


class Face:
    """Only for the box that has the desktop (`peers`): the windows obey nobody else. Every callback comes through `deliver`."""

    def __init__(self, lang="tr", deliver=None):
        """`deliver(call)` runs `call()` on the caller's one thread; without it the callbacks come on a thread of the face's own."""
        self._lang = lang
        self._deliver = deliver or (lambda call: call())
        self._lock = threading.Lock()
        self._link = None
        self._shown = 0             # counts what was shown in front: what he does with an earlier one is nothing
        self._calls = {}            # what the page says -> whom it is told, for the window in front
        self._going = {}            # the window that goes -> whom that is told
        self._chosen = None         # whom a choice in the box is told
        self._stop_key = ""
        self.mark = None            # eight hex digits, new with every box: all windows from then on are called dxb-fast-hand-<mark>
        self._since = None          # when the hand began, for the seconds on its sign

    def stop_with(self, key):
        """The name of the key that stops the hand, as its sign shows it; `""`: it shows none."""
        self._stop_key = key

    # --- the windows that have the keyboard ------------------------------------------------------
    def ask(self, on_text, on_speak, on_close):
        """Open the box; a closing line that still stands goes. `on_text(sentence)`: he wants it sent; `on_speak(True)` when the
        speak key goes down, `False` when it comes up, `None` when the box has lost the keyboard while he held it; `on_close()`."""
        self.mark = secrets.token_hex(4)
        self._send("mark", mark=self.mark)
        self._front("ask", {"text": on_text, "speak": on_speak, "close": on_close, "choose": lambda chosen: self._chosen(*chosen)})
        return Box(self)

    def question(self, asked, until, on_input):
        """Ask him. `asked`: a `telling.Asked`; `until`, on the clock of `time.monotonic()`: when silence is a no; the window counts
        down to it and does nothing at its end. `on_input(what, ...)` is told all he does, and what became visible, as the calls of
        `consent.Consent` take it: `"shown"`, `"all_up"`, `"lost"`, `"end_seen"`, `"key"`, `"button"`, `"closed"`, with the page's own
        clock in seconds."""
        self._front("question", {"input": lambda told: on_input(*told)},
                    sentence=asked.sentence, text=asked.text, picture=asked.picture, until=until)
        return Question(self)

    def gone(self, then):
        """Close what has the keyboard; `then(True)` once it is off the screen, `then(False)` when that takes longer than 1 s."""
        self._going[self._shown] = then
        self._send("gone", n=self._shown)

    # --- those that never have it --------------------------------------------------------------------
    def working(self, on):
        """The sign that the hand works, with the seconds since it first stood there; between two closing lines they go on."""
        if on and self._since is None:
            self._since = time.monotonic()
        self._send("working", on=on, since=self._since, stop=self._stop_key)

    def clear(self, box):
        """No window but one that has the keyboard covers this `[left, top, right, bottom]` of the screen, until the next call;
        `None`: they may."""
        self._send("clear", box=box)

    def closing(self, line):
        """`line`, a `telling.Line`, for its time, also when the caller has ended meanwhile. The sign goes."""
        self._since = None
        self._send("closing", text=line.text, good=line.good, seconds=line.stands_s)

    def close(self):
        """Let go of the windows; all but a closing line leaves the screen."""
        with self._lock:
            link, self._link = self._link, None
        if link:
            link.shutdown(socket.SHUT_RDWR)

    # --- the process behind it ----------------------------------------------------------------------------
    def _front(self, moment, calls, **said):
        self._shown += 1
        self._calls = calls
        self._send(moment, n=self._shown, **said)

    def _send(self, moment, **said):
        line = json.dumps({"moment": moment, "lang": self._lang, **said}).encode() + b"\n"
        with self._lock:
            if self._link is None:
                self._link = _reach()
                threading.Thread(target=self._listen, args=(self._link,), name="fast-hand-face", daemon=True).start()
            try:
                self._link.sendall(line)
            except OSError:
                pass        # it broke: `_listen` tells the caller

    def _listen(self, link):
        with link:
            try:
                for line in link.makefile():
                    said = json.loads(line)
                    self._deliver(lambda said=said: self._heard(said))
            except OSError:
                pass
        with self._lock:
            broke = self._link is link
            if broke:
                self._link = None
        if broke:       # its windows went with it: the box is closed, and so is a question
            self._deliver(lambda: self._heard({"n": self._shown, "close": [], "input": ["closed"]}))
            self._deliver(lambda: [self._heard({"n": n, "gone": False}) for n in list(self._going)])

    def _heard(self, said):
        if "gone" in said:
            if then := self._going.pop(said["n"], None):
                then(said["gone"])
        elif said["n"] == self._shown:
            for what in self._calls.keys() & said.keys():
                self._calls[what](*([] if what == "close" else [said[what]]))


class Box:
    """The box that stands open."""

    def __init__(self, face):
        self._face = face

    def add(self, words):
        """Behind what stands in the field."""
        self._face._send("add", words=words)

    def say(self, line):
        """A `telling.Line` under the field, until he speaks again or words come."""
        self._face._send("say", line=line.text)

    def level(self, value):
        """How loud he is now, 0 to 1, while he holds the speak key. "Dinliyor" stands there from the first one on: call it only
        when the microphone is open."""
        self._face._send("level", value=value)

    def brains(self, models, chosen, on_choose):
        """What he can choose from, `[{"name", "levels"}]`, and what is chosen, `(model, level)`. `on_choose(model, level)`."""
        self._face._chosen = on_choose
        self._face._send("brains", models=models, chosen=list(chosen))


class Question:
    """The question that stands."""

    def __init__(self, face):
        self._face = face

    def stand(self, on):
        """Show that `"yes"` or `"no"` has the keyboard."""
        self._face._send("stand", on=on)


def _reach():
    """A link to the process with the windows, which is started when nobody answers."""
    folder = Path(os.environ["XDG_RUNTIME_DIR"])
    link = _link(folder / SOCKET)
    if link:
        return link
    with open(folder / LOG, "wb") as log:
        process = subprocess.Popen([sys.executable, "-B", str(WINDOWS)], stdin=subprocess.DEVNULL, stdout=log, stderr=log, start_new_session=True)
    deadline = time.monotonic() + UP_S
    while time.monotonic() < deadline:
        if link := _link(folder / SOCKET):
            return link
        if process.poll() is not None and not (link := _link(folder / SOCKET)):
            break
        time.sleep(0.01)
    raise RuntimeError(f"the face did not come up; see {folder / LOG}")


def _link(path):
    """`None` when nobody answers, and when it is another program: what comes from there counts as what he does."""
    link = socket.socket(socket.AF_UNIX)
    if link.connect_ex(os.fspath(path)) == 0 and peers.is_program(link, WINDOWS):
        return link
    link.close()
    return None

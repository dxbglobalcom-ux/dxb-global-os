"""A box without a desktop: `Talk` with a made-up face, run, ear, owner and clock."""
import heapq
from pathlib import Path
from types import SimpleNamespace
import sys
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from talk import Talk
import telling

SEND = dict.fromkeys(telling.ABOUT) | {"kind": "send", "act": "press", "program": "Chrome", "title": "Sohbet", "keys": ["return"],
                                       "text": "Yarın geliyorum.", "picture": "/x/q1.png"}
BRAINS = {"known": True, "models": [{"name": "terra", "levels": ["low"]}, {"name": "astra", "levels": ["low", "medium"]},
                                    {"name": "sol", "levels": ["low"]}], "chosen": {"model": "terra", "effort": "low"}}


class Clock:
    def __init__(self):
        self.t, self.due = 100.0, []

    def now(self):
        return self.t

    def later(self, seconds, call):
        heapq.heappush(self.due, (self.t + seconds, len(self.due) + self.t * 1e6, call))

    def pass_(self, seconds):
        until = self.t + seconds
        while self.due and self.due[0][0] <= until:
            self.t, _, call = heapq.heappop(self.due)
            call()
        self.t = until


class Face:
    """Notes what stands; `gone` waits until the test lets the window go."""

    def __init__(self):
        self.front, self.sign, self.line, self.clears, self.waits, self.said = None, False, None, [], [], []
        self.asked, self.stood, self.levels, self.lists = None, None, [], []

    def ask(self, on_text, on_speak, on_close):
        self.front, self.line, self.boxes = "box", None, getattr(self, "boxes", 0) + 1
        self.text, self.speak, self.shut = on_text, on_speak, on_close
        return SimpleNamespace(add=lambda words: self.said.append(("add", words)), say=lambda line: self.said.append(("say", line.text)),
                               level=self.levels.append, brains=lambda *what: self.lists.append(what))

    def question(self, asked, until, on_input):
        self.front, self.asked, self.until, self.input = "question", asked, until, on_input
        return SimpleNamespace(stand=lambda on: setattr(self, "stood", on))

    def gone(self, then):
        self.waits.append(then)

    def leaves(self, there=True):
        """The window has left the screen, or has not in time."""
        if there:
            self.front = None
        waits, self.waits = self.waits, []
        for then in waits:
            then(there)

    def working(self, on):
        self.sign = on

    def clear(self, box):
        self.clears.append(box)

    def closing(self, line):
        self.line = line

    # what he does with a question
    def shown(self, at=10.0):
        self.input("shown", at, False)

    def yes(self, at=12.0):
        self.input("button", True, at, "yes")
        self.input("button", False, at + 0.1, "yes")

    def no(self, at=12.0):
        self.input("button", True, at, "no")
        self.input("button", False, at + 0.1, "no")


class Bench(unittest.TestCase):
    def setUp(self):
        self.clock, self.face, self.runs, self.calls = Clock(), Face(), [], []
        self.free, self.holder, self.passes = True, None, True
        self.ear = SimpleNamespace(begin=self.begin, end=lambda id, then: self.calls.append(("end", id)) or setattr(self, "then", then),
                                   cancel=lambda: self.calls.append(("cancel",)))
        self.owner = SimpleNamespace(take=self.take, free=lambda: setattr(self, "free", True), who=lambda: self.holder,
                                     pass_on=lambda: self.calls.append(("pass on",)) or self.passes,
                                     stop=self.stop_a_session)
        self.brains = SimpleNamespace(known=lambda then: then(BRAINS), choose=self.choose)
        self.refusal, self.choosing_takes_time = None, False
        self.talk = self.talker()

    def talker(self, brains=None):
        return Talk(self.face, self.start, self.ear, self.clock, self.owner, "tr", brains)

    def begin(self, id, on_level, on_full=None):
        self.calls.append(("begin", id))
        self.level, self.full = on_level, on_full

    def stop_a_session(self, home):
        self.calls.append(("stop", home))
        self.free = self.holder["who"] == "run"     # it is gone; a box that is stuck stays

    def take(self):
        free, self.free = self.free, False
        return free

    def choose(self, model, level, then):
        self.calls.append(("choose", model, level))
        self.chosen = lambda: then(self.refusal)
        if not self.choosing_takes_time:
            self.chosen()

    def start(self, sentence, brain, on_event, on_exit):
        run = SimpleNamespace(sentence=sentence, brain=brain, exit=on_exit, answers=[], stops=0,
                              say=lambda ev, **more: on_event({"ev": ev, **more}))
        run.answer = lambda approved, n, then: run.answers.append((approved, n)) or setattr(run, "reply", then)
        run.stop = lambda: setattr(run, "stops", run.stops + 1)
        self.runs.append(run)
        return run

    def working(self, sentence="Formu doldur"):
        self.talk.pressed()
        self.face.text(sentence)
        self.face.leaves()
        return self.runs[-1]

    def asked(self, n=1):
        run = self.runs[-1] if self.runs and n > 1 else self.working()
        run.say("question", n=n, about=SEND, line="press return", until=self.clock.now() + 120)
        self.face.shown()
        return run

    def end(self, run, outcome="done", code=None, **more):
        run.say("end", **{"outcome": outcome, "code": code, "message": "", "seconds": 3, "carried": 0, "cut": 0, "typed": 0, "seen": 0,
                          "unseen": [], "saved": [], **more})

    def assertLine(self, name):
        self.assertEqual(self.face.line, telling.line(name))

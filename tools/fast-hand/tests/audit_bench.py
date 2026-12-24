"""What the tests of the audit's findings share: a run whose stream can go silent, and small helpers."""
import dataclasses
import functools
import time
from unittest.mock import patch

from PIL import ImageDraw

from fakes import Eye
from harness import Run

FIRST, SECOND, THIRD, FOURTH = (f"c_{n:012d}" for n in range(1, 5))
ESC = [("_ks", 0xFF1B, True), ("_ks", 0xFF1B, False)]
UP = [("button", "left", True), ("button", "left", False)]


class Stream(Eye):
    """An eye like the real one: with `silent` set, it goes on showing one picture whose time stands still."""
    silent = None

    def look(self):
        look = super().look()
        return look if self.silent is None else dataclasses.replace(look, t=self.silent)

    def silence(self):
        self.silent = time.monotonic()

    def wake(self, **fields):
        self.silent = None
        self.set(**fields)


class AuditRun(Run):
    def setUp(self):
        super().setUp()
        self.eye = Stream(self.eye.current)

    def with_box(self, *box, gray=60):
        """The present picture and a filled box on it, in screen pixels."""
        shown = self.eye.current.picture.copy()
        ImageDraw.Draw(shown).rectangle(box, fill=(gray,) * 3)
        return shown

    def before_line(self, line, action):
        """`action` runs when the brain is about to send this line."""
        def before(event):
            if event["type"] == "computer.commands" and event["data"]["cmds"][0]["line"] == line:
                action()
        self.peer.before_send = before

    def after_call(self, call, action, nth=1):
        """`action` runs right after the hand's `nth` call like this."""
        def after(done):
            if done == call and self.calls.count(call) == nth:
                action()
        self.op.after = after

    def search(self, answer):
        """The desktop can tell what the overview's search has found."""
        import client
        self.enterContext(patch.object(client, "FastHand", functools.partial(client.FastHand, search=answer)))

    def steps(self):
        return [(e["line"], e["outcome"]) for e in self.events("step")]

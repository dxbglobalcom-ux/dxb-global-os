"""Finishing pass: a line is answered once the screen stands still again (contract 8.3)."""
from pathlib import Path
import sys
import threading
import time

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from harness import RESULT, decode, picture
from finishing_bench import FinishingRun

SUPER_UP = ("_ks", 0xFFEB, False)


class Answer(FinishingRun):
    def answered_at(self, n=0):
        return [at for at, message in self.peer.received
                if isinstance(message, dict) and message["type"] == RESULT][n]

    def later(self, seconds, action):
        timer = threading.Timer(seconds, action)
        self.addCleanup(timer.cancel)
        timer.start()

    def test_S40_a_window_that_opens_late(self):
        """0.2 s of nothing, then five pictures 0.03 s apart, then it stands."""
        self.stood_at = None

        def show(gray):
            self.eye.set(picture=picture(gray=gray))
            self.stood_at = time.monotonic()

        def opens(call):
            if call == ("_ks", 0xFFE3, False):
                for n in range(5):
                    self.later(0.2 + n * 0.03, lambda gray=200 - 30 * n: show(gray))
        self.op.after = opens
        self.launch([["press ctrl+s"]], settle_max_s=2)
        self.finish()
        self.assertGreater(self.answered_at(), self.stood_at)
        at = self.answered_at()
        newest = [message for moment, message in self.peer.received if isinstance(message, bytes) and moment < at][-1]
        self.assertAlmostEqual(decode(newest).convert("L").getpixel((5, 5)), 80, delta=3)

    def opening(self, comes):
        """The overview opens with Super and closes with Return; the new window comes later, or never."""
        def after(call):
            if call == SUPER_UP:
                self.eye.set(overview=True)
            elif call == ("_ks", 0xFF0D, False):
                self.returned = time.monotonic()
                self.eye.set(overview=False)
                if comes:
                    self.later(0.3, lambda: self.eye.set(front="editor", picture=picture(gray=90)))
        self.op.after = after
        self.launch([['open "Editor"']], window_s=0.8, approve={"return"})
        self.finish()
        self.results(True)
        return self.answered_at() - self.returned

    def test_S41_open_waits_for_the_new_window(self):
        took = self.opening(comes=True)
        self.assertGreater(took, 0.3)
        self.assertLess(took, 0.75)

    def test_S41_and_not_for_ever(self):
        took = self.opening(comes=False)
        self.assertGreater(took, 0.75)
        self.assertLess(took, 2)

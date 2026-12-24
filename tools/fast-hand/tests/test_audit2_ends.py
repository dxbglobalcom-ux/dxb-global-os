"""The second audit, A7 and A8: a run always ends, and the clipboard is the user's (contract 8.5, 10.1)."""
from pathlib import Path
import sys
import threading
import time
from types import SimpleNamespace
from unittest.mock import MagicMock, patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from harness import PASTE, Isolated, NoDesktop, Run, records
with NoDesktop():
    import hand
from fakes import Clipboard, Operator
from test_trial_guard import RealRun

QUICK = {"OPENING_S": 1, "CLOSING_S": 1, "STEP_S": 1, "ANSWER_S": 1}


class NothingWaitsForEver(RealRun):
    def test_G1_a_desktop_that_does_not_open(self):
        run = self.real(['done "x"'], sticks_opening="alone", times=QUICK)
        out, err = run.communicate(timeout=20)
        self.assertLess(run.returncode, 0, err)
        rows = records(self.log())
        self.assertEqual([row["ev"] for row in rows], ["error", "end"])
        self.assertIn("opening the desktop", rows[0]["message"])

    def test_G1_a_step_that_never_comes_back(self):
        run = self.real(["move 10 10"], sticks_at={"call": ["move", 20, 20], "how": "alone"}, times=QUICK)
        self.until(lambda: self.calls("move", 20, 20), timeout=15, label="the move")
        error, _, _ = self.ended(run, time.monotonic(), 6)
        self.assertIn("move", error["message"])

    def test_G1_accessibility_that_never_answers(self):
        run = self.real(["press return"], front_hangs=True, times=QUICK)
        out, err = run.communicate(timeout=20)
        self.assertEqual(run.returncode, 3, (out, err))
        rows = records(self.log())
        self.assertEqual([row["code"] for row in rows if row["ev"] == "error"], ["accessibility"])
        self.assertEqual((rows[-1]["ev"], rows[-1]["outcome"]), ("end", "error"))

    def test_G1_a_closing_that_never_ends(self):
        run = self.real(['done "x"'], sticks_closing="alone", times=QUICK)
        run.communicate(timeout=20)
        self.assertLess(run.returncode, 0)
        self.assertEqual(records(self.log())[-1]["outcome"], "done")

    def test_G2_the_worker(self):
        import asker
        self.enterContext(patch.object(asker, "ANSWER_S", 0.2))
        worker = asker.Asker()
        self.assertEqual(worker.ask(max, 1, 2), 2)
        with self.assertRaises(asker.Hangs):
            worker.ask(threading.Event().wait)


class HisClipboard(Isolated):
    def setUp(self):
        super().setUp()
        self.op = Operator()
        self.clip = Clipboard(self.op)
        self.hand = hand.Hand(self.op, self.clip, (3440, 1440), sleep=lambda _: None)

    def type(self, text):
        from lines import Step
        return self.hand.carry(Step(verb="type", raw=text, text=text), None)

    def test_K2_he_copies_something_while_the_text_is_pasted(self):
        self.op.after = lambda call: call == PASTE[-1] and setattr(self.clip, "is_ours", False)
        self.assertTrue(self.type("çay"))
        self.assertEqual(self.op.calls, [("save",), ("put_text", "çay"), *PASTE])

    def test_K2_between_two_pieces(self):
        his, first = object(), []

        def copied(call):
            if call == PASTE[-1] and not first:
                first.append(call)
                self.clip.is_ours, self.clip.saved = False, his
            if call[0] == "put_text":
                self.clip.is_ours = True
        self.op.after = copied
        put_text = self.clip.put_text
        self.clip.put_text = lambda text: (put_text(text), copied(("put_text", text)))
        self.type("çay\nsüt")
        self.assertEqual([call for call in self.op.calls if call[0] in ("save", "restore")], [("save",), ("save",), ("restore", his)])


class RealClipboard(Isolated):
    """`clipboard.Clipboard` itself, over a compositor made of mocks."""

    def setUp(self):
        super().setUp()
        gi = MagicMock()
        modules = {"gi": gi, "gi.repository": gi.repository}
        self.enterContext(patch.dict(sys.modules, modules))
        self.enterContext(patch.dict(sys.modules))
        sys.modules.pop("clipboard", None)
        import clipboard
        self.enterContext(patch.object(clipboard, "_Keeper"))
        self.clip = clipboard.Clipboard(MagicMock())

    def news(self, ours, *types):
        self.clip._on_owner(*[None] * 5, SimpleNamespace(unpack=lambda: ({"mime-types": (types,), "session-is-owner": ours},)))

    def test_K1_one_type_that_cannot_be_read(self):
        self.news(False, "text/plain", "text/html")
        self.clip._read = {"text/plain": b"x", "text/html": None}.get
        with self.assertRaisesRegex(RuntimeError, "whole"):
            self.clip.save()
        self.clip._read = {"text/plain": b"x", "text/html": b""}.get
        self.assertEqual(self.clip.save(), {"text/plain": b"x", "text/html": b""})

    def test_K2_whose_it_is(self):
        self.news(False, "text/plain")
        self.clip.put_text("ours")
        self.news(False, "text/plain")      # the news of the owner before us, late
        self.assertTrue(self.clip.is_ours)
        self.news(True)
        self.assertTrue(self.clip.is_ours)
        self.news(False, "text/plain")
        self.assertFalse(self.clip.is_ours)


class InARun(Run):
    def test_K1_the_line_fails_and_nothing_is_touched(self):
        def save():
            raise RuntimeError("what is on the clipboard could not be read whole")
        self.clip.save = save
        self.launch([['type "çay"']])
        self.error(None)
        self.results("hand_failed")
        self.assertEqual(self.calls, [])

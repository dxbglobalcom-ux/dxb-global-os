"""The guard, seen from the inside: what the hand owes it, and what it reads from the run's sign of life."""
import json
from pathlib import Path
import sys
import time

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from harness import Isolated, NoDesktop, Run, Sandbox
from fakes import Clipboard, Operator
with NoDesktop():
    from hand import Hand
    from lines import parse
    from runlog import summary

SCREEN = (3440, 1440)
REPEATS, RESTS = 1, 5       # seconds the contract gives a key that repeats, and one that does not
LETTER_A, SHIFT, CTRL = 0x61, 0xFFE1, 0xFFE3


class Owing(Isolated):
    """A hand with a sign; `self.seen` holds what was owed right after each of its calls."""
    def setUp(self):
        super().setUp()
        from guard import Sign
        self.sign = Sign()
        self.op, self.seen = Operator(), []
        self.op.after = self.look
        self.hand = Hand(self.op, Clipboard(self.op), SCREEN, sleep=lambda _: None, sign=self.sign)

    def look(self, call):
        owed = self.sign.owed
        self.seen.append((call, owed and (owed[0], owed[1] - time.monotonic())))

    def carry(self, line):
        self.assertTrue(self.hand.carry(parse(line), SCREEN))

    def owed_after(self, *call):
        """`(name, seconds left)` that stood on the page while this call was made; the first of several."""
        return next(owed for made, owed in self.seen if made == call)

    def within(self, owed, name, seconds):
        self.assertIsNotNone(owed, "nothing was owed")
        self.assertEqual(owed[0], name)
        self.assertAlmostEqual(owed[1], seconds, delta=0.3)

    def test_H32_a_letter(self):
        self.carry('type "a/"')
        self.within(self.owed_after("_ks", LETTER_A, True), "a", REPEATS)
        self.within(self.owed_after("_ks", 0x2F, True), "/", REPEATS)
        self.within(self.owed_after("_ks", LETTER_A, False), "a", REPEATS)    # still owed while it is on its way up
        self.assertIsNone(self.sign.owed)

    def test_H32_a_combination_owes_the_repeating_key_first(self):
        self.carry("press ctrl+shift+a")
        self.within(self.owed_after("_ks", CTRL, True), "ctrl", RESTS)
        self.within(self.owed_after("_ks", LETTER_A, True), "a", REPEATS)
        self.within(self.owed_after("_ks", SHIFT, False), "ctrl", RESTS)
        self.assertIsNone(self.sign.owed)

    def test_H32_buttons(self):
        for line in ("click 10 10", "click 10 10 x3", "drag 10 10 200 200"):
            with self.subTest(line=line):
                self.seen.clear()
                self.carry(line)
                self.within(self.owed_after("button", "left", True), "mouse_left", RESTS)
                self.within(self.owed_after("button", "left", False), "mouse_left", RESTS)
                self.assertIsNone(self.sign.owed)

    def test_H32_a_pasted_text_and_a_scroll(self):
        self.carry('type "ğ"')
        self.within(self.owed_after("_ks", CTRL, True), "ctrl", RESTS)
        self.within(self.owed_after("_ks", 0x76, True), "v", REPEATS)
        self.carry("scroll 10 10 0 360")
        self.assertIsNone(self.owed_after("scroll", "down", 1))
        self.assertIsNone(self.sign.owed)

    def test_H33_a_hold_is_owed_by_the_brains_patience(self):
        for line, name, release in (("hold shift", "shift", "release shift"),
                                    ("hold mouse", "mouse_left", "release mouse"), ("hold ctrl", "ctrl", "release all")):
            with self.subTest(line=line):
                self.carry("move 10 10")
                self.sign.holds_until(time.monotonic() + 130)
                self.carry(line)
                self.assertEqual(self.sign.owed[0], name)
                self.assertAlmostEqual(self.sign.owed[1] - time.monotonic(), 130, delta=0.3)
                self.sign.holds_until(time.monotonic() + 200)
                self.assertAlmostEqual(self.sign.owed[1] - time.monotonic(), 200, delta=0.3)
                self.carry("press a")
                self.assertAlmostEqual(self.sign.owed[1] - time.monotonic(), 200, delta=0.3)
                self.carry(release)
                self.assertIsNone(self.sign.owed)

    def test_H34_what_did_not_come_up_stays_owed_until_the_session_is_closed(self):
        def after(call):
            if call in (("_ks", SHIFT, False), ("_ks", LETTER_A, False)):
                raise RuntimeError("the desktop does not answer")
        self.op.stop = lambda: None
        self.op.after = after
        self.sign.holds_until(time.monotonic() + 130)
        self.carry("hold shift")
        with self.assertRaises(RuntimeError):
            self.carry('type "a"')
        self.within((self.sign.owed[0], self.sign.owed[1] - time.monotonic()), "a", REPEATS)
        self.assertEqual(self.hand.release_all(), [])
        self.assertIsNotNone(self.sign.owed)
        self.hand.cut_off()
        self.assertIsNone(self.sign.owed)


class TheClientSaysHowLong(Run):
    def test_H33_the_brains_last_word_counts(self):
        """`silence_s` and `answer_within_s` after the last word, renewed while the brain is heard."""
        from guard import Sign
        import hand
        sign = Sign()
        made = hand.Hand.__init__
        def with_sign(this, *args, **more):
            made(this, *args, sign=sign, **more)
        hand.Hand.__init__ = with_sign
        self.addCleanup(setattr, hand.Hand, "__init__", made)
        self.launch([["hold shift", "wait 1500", "wait 10", "wait 1500", "release shift"]], silence_s=20,
                    answer_within_s=10, heartbeat_s=0.4)
        first = self.until(lambda: sign.owed, label="the held key")
        self.assertEqual(first[0], "shift")
        self.assertAlmostEqual(first[1] - time.monotonic(), 30, delta=2.5)
        self.until(lambda: sign.owed and sign.owed[1] > first[1] + 1, label="a later time")
        self.finish()
        self.assertIsNone(sign.owed)


class Reading(Isolated):
    def setUp(self):
        super().setUp()
        from guard import Sign
        self.sign = Sign()
        self.sign.alive()
        self.now = time.monotonic()

    def test_F1_the_sign_of_life(self):
        self.assertIsNone(self.sign.overdue(self.now + 2.9))
        self.assertRegex(self.sign.overdue(self.now + 3.1), "sign of life")

    def test_F1_a_key_that_stays_down(self):
        self.sign.down("slash", 1)
        self.assertIsNone(self.sign.overdue(self.now + 0.9))
        self.assertRegex(self.sign.overdue(self.now + 1.1), "slash")
        self.sign.up("slash")
        self.assertIsNone(self.sign.overdue(self.now + 1.1))

    def test_F1_the_guard_reads_the_same_page(self):
        from guard import PAGE_BYTES, Sign
        page = bytearray(PAGE_BYTES)
        run, guard = Sign(page), Sign(page)
        run.alive()
        self.assertIsNone(guard.overdue(time.monotonic()))
        run.down("ç" * 200, 1)      # a name that does not fit
        self.assertRegex(guard.overdue(time.monotonic() + 1.1), "çç")
        run.up("ç" * 200)
        self.assertIsNone(guard.overdue(time.monotonic() + 1.1))


class Log(Sandbox):
    def test_L9_a_log_without_a_request(self):
        path = self.home / "log.jsonl"
        path.write_text("".join(json.dumps(row) + "\n" for row in (
            {"ev": "error", "t": 5, "m": 5, "code": "frozen", "message": "x", "stacks": None},
            {"ev": "end", "t": 5, "m": 5, "outcome": "frozen", "exit_code": 138, "message": "x"})))
        self.assertEqual(summary(path), {
            "start_s": None, "first_input_s": None, "first_decision_s": None, "first_step_s": None, "done_s": None,
            "batches": 0, "carried": 0, "questions": 0, "asked_s": 0})

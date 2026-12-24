"""Decision T1 of the trial: the key name `delete` is the forward Delete key, and a yes to it deletes."""
from itertools import product
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from harness import NoDesktop, Isolated, Run, DELETE, FORM, K, NACK, RISK, UNKNOWN
with NoDesktop():
    from asking import question_for
    from hand import Hand
    from lines import parse
from fakes import Clipboard, Operator

DEL, BACKSPACE = K(0xFFFF), K(0xFF08)
FLAGS = ("return", "unnamed")


class Keys(Isolated):
    def pressed(self, line):
        operator = Operator()
        Hand(operator, Clipboard(operator), (3440, 1440), sleep=lambda _: None).carry(parse(line), (1720, 720))
        return operator.calls

    def test_H31_delete_is_the_forward_delete_key(self):
        shift = K(0xFFE1)
        for line, calls in (("press delete", DEL), ("press DELETE", DEL), ("key delete", DEL),
                            ("press shift+delete", [shift[0], *DEL, shift[1]])):
            with self.subTest(line=line):
                self.assertEqual(self.pressed(line), calls)

    def test_H31_holds_backspace_keeps_its_own_names(self):
        for line in ("press backspace", "press bksp"):
            with self.subTest(line=line):
                self.assertEqual(self.pressed(line), BACKSPACE)

    def test_R62_delete_is_asked_about_whatever_stands_around_it(self):
        lines = ("press delete", "press Delete", "press ctrl+delete", "press shift+delete", "press delete+alt", "hotkey ctrl+shift+delete")
        circumstances = product(lines, (frozenset(), frozenset(FLAGS)), (False, True), ((), ("ctrl",), ("shift", "mouse_left")),
                                (None, UNKNOWN, RISK))
        unasked = []
        for line, approve, overview, held, reason in circumstances:
            question = question_for(parse(line), request=FORM, overview=overview, named=None, approve=approve, held=held,
                                    brain_asks=reason is not None, brain_reason=reason)
            if question is None or question.rule != 2:
                unasked.append((line, sorted(approve), overview, held, reason))
        self.assertEqual(unasked, [])


class Runs(Run):
    def test_R63_a_yes_to_delete_deletes(self):
        self.launch([["press delete"]], request=DELETE, approve=FLAGS)
        self.question(2, "press delete")
        self.assertEqual(self.calls, [])
        self.assertIs(self.client.answer(True), True)
        self.finish()
        self.assertEqual(self.calls, DEL)
        self.results(True)
        self.assertEqual(self.received(NACK), [])

    def test_R63_a_no_presses_nothing(self):
        self.launch([["press delete"]], request=DELETE, approve=FLAGS)
        self.question(2, "press delete")
        self.assertIs(self.client.answer(False), True)
        self.no()
        self.assertEqual(self.calls, [])

    def test_C33_a_dry_run_says_what_would_be_asked(self):
        self.launch([["press delete"]], request=DELETE, dry=True, approve=FLAGS)
        self.finish()
        self.assertEqual([(step["line"], step["outcome"], step.get("would_ask")) for step in self.events("step")],
                         [("press delete", "acknowledged", 2)])

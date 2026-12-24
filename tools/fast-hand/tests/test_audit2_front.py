"""The second audit, A5: an unclear front is no front (contract 7.1)."""
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from harness import Isolated, NoDesktop
with NoDesktop():
    import front as front_module
    from front import Claim, Front
from audit_bench import FIRST, AuditRun

SIZE, SHOWN = (900, 600), (950, 650)
MENU = (268, 310)


def claim(name, size=SIZE):
    return Claim(name=name, program=name, title=name, size=size, dialog=False)


class Unclear(Isolated):
    def setUp(self):
        super().setUp()
        self.front = Front()

    def now(self, *names, shown, silent=()):
        """`shown`: name of the compositor's window -> its size, from the lowest to the highest; `None`: the shell is silent."""
        place = getattr(front_module, "Place", None)
        stack = shown and [place(name, size) for name, size in shown.items()] if place else shown and list(shown.values())
        found = self.front.of([claim(name) for name in names], silent, stack if place else lambda: stack)
        return found and (found.name, self.front.place if place else None)

    def test_S50_two_claims_fit_the_one_window_that_is_shown(self):
        self.assertIsNone(self.now("a", "b", shown={"1": SHOWN}))

    def test_S50_the_shell_does_not_answer(self):
        self.assertIsNone(self.now("a", shown=None))

    def test_S50_the_order_is_looked_at_every_time(self):
        self.front = Front()
        small = Claim(name="b", program="b", title="b", size=(700, 500), dialog=False)
        place = getattr(front_module, "Place", lambda name, size: size)
        low, high = place("1", SHOWN), place("2", (750, 550))
        for stack, wanted in (([low, high], "b"), ([high, low], "a")):
            found = self.front.of([claim("a"), small], (), stack if hasattr(front_module, "Place") else lambda: stack)
            with self.subTest(wanted=wanted):
                self.assertEqual(found and found.name, wanted)

    def test_S51_the_program_in_front_is_busy(self):
        self.now("a", shown={"1": SHOWN})
        self.assertEqual(self.now(shown={"1": SHOWN}, silent=("a",)), ("a", "1"))
        self.assertIsNone(self.now("elsewhere", shown={"1": (300, 300)}, silent=("a",)), "another claim stands")
        self.now("a", shown={"2": SHOWN, "1": SHOWN})
        self.assertEqual(self.now(shown={"1": SHOWN, "2": SHOWN}, silent=("a",)), ("", "2"), "another window of its size on top")

    def test_S52_something_stands_over_the_only_claim(self):
        self.assertIsNone(self.now("a", shown={"1": SHOWN, "2": (1000, 500)}))
        self.assertIsNone(self.now("a", shown={"1": SHOWN, "2": MENU}, silent=("b",)))
        found = self.now("a", shown={"1": SHOWN, "2": MENU})
        self.assertEqual(found[0], "a")


class Refused(AuditRun):
    def test_S53_nobody_knows_which_window_is_in_front(self):
        self.eye.set(front=None)
        self.launch([["press a"]])
        self.finish()
        self.refusal("front", FIRST)
        self.assertEqual(self.calls, [])

    def test_S53_another_of_the_compositors_windows(self):
        self.eye.set(place="1")
        self.before_line("press a", lambda: self.eye.set(place="2"))
        self.launch([["press a"]])
        self.finish()
        self.refusal("front", FIRST)
        self.assertEqual(self.calls, [])

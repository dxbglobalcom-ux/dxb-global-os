"""Finishing pass 2: a run that did what was asked knows it, and ends as done (contract 5, 7.4)."""
from pathlib import Path
import sys
import time

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from harness import DELETE
from finishing_bench import BOTH, FinishingRun

CLICK, PLACE = "click 826 330", (1652, 660)


class Deed(FinishingRun):
    def allowed(self, *batches, stays=False):
        """The brain clicks `Move to Trash`, the caller allows it, the menu closes (or `stays`); then another window comes."""
        from asking import Named
        self.namer.points[PLACE] = Named(None, "Move to Trash")
        def closed(call):
            if call == ("button", "left", False) and not stays:
                self.namer.points[PLACE] = Named(None, "not.txt")
        self.op.after = closed
        self.launch([[CLICK], ['done "Bulamadım"']], [['done "Silindi"']], request=DELETE, approve=BOTH)
        self.question(3, CLICK)
        self.client.answer(True)

    def thinks(self, seconds, line):
        self.before_line(line, lambda: time.sleep(seconds))

    def test_V6_the_brain_is_told_what_it_did_before_it_plans_again(self):
        self.thinks(1, 'done "Bulamadım"')
        self.allowed()
        self.finish(message="Silindi")
        texts = [data["text"] for data in self.received("input.text.append")]
        self.assertEqual(len(texts), 2)
        self.assertTrue(texts[1].startswith(DELETE))
        self.assertIn(f"The caller allowed {CLICK}", texts[1])
        self.assertEqual(self.steps(), [(CLICK, "carried"), ('done "Silindi"', "acknowledged")])

    def test_V6_the_delete_key_too_when_the_screen_changed(self):
        for changes, message in ((True, "Silindi"), (False, "Bulamadım")):
            with self.subTest(changes=changes):
                run = Deed()
                try:
                    run.setUp()
                    if changes:
                        run.after_call(("_ks", 0xFFFF, False), lambda: run.eye.set(picture=run.with_box(100, 300, 900, 340)))
                    run.thinks(1, 'done "Bulamadım"')
                    run.launch([["press delete"], ['done "Bulamadım"']], [['done "Silindi"']], request=DELETE, approve=BOTH)
                    run.question(2, "press delete")
                    run.client.answer(True)
                    run.finish(message=message)
                finally:
                    run.doCleanups()

    def test_V7_holds_the_same_answer_goes_on(self):
        self.allowed()
        self.finish(message="Bulamadım")
        self.assertEqual(len(self.received("input.text.append")), 1)

    def test_V7_holds_what_is_still_there_has_not_been_pressed(self):
        self.thinks(1, 'done "Bulamadım"')
        self.allowed(stays=True)
        self.finish(message="Bulamadım")
        self.assertEqual(len(self.received("input.text.append")), 1)

"""Finishing pass: a run that was asked to save looks at the disk (contract 4.2)."""
import os
from pathlib import Path
import sys
import time

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from harness import NoDesktop, records
with NoDesktop():
    import saved
from finishing_bench import BOTH, FinishingRun, Front

AWAY = "stale_target"


class Saved(FinishingRun):
    def setUp(self):
        super().setUp()
        self.file = self.home / "not.txt"
        self.enterContext(self.patched_wait())

    def patched_wait(self):
        from unittest.mock import patch
        return patch.object(saved, "WAIT_S", 0.3)

    def done(self, *lines, during=None):
        """A run whose brain writes these `done` lines, a turn each until one is taken."""
        self.launch(*[[[line] for line in lines]])
        if during:
            during()

    def end(self):
        return self.events("end")[0]

    def test_V1_a_file_written_during_the_run(self):
        for number, form in enumerate(("saved {}", "saved: {}", 'saved "{}"', "Kaydedildi, saved {}.")):
            with self.subTest(form=form):
                self.assertEqual(saved.paths_in(form.format("/a b/not.txt")), [Path("/a b/not.txt")])
        self.assertEqual(saved.paths_in("saved /a/b.txt; /c d/e.txt"), [Path("/a/b.txt"), Path("/c d/e.txt")])
        self.assertEqual(saved.paths_in("saved ~/b.txt"), [Path.home() / "b.txt"])
        self.assertEqual(saved.paths_in("I saved the note"), [])
        self.before_line(f'done "saved {self.file}"', lambda: self.file.write_text("merhaba"))
        self.done(f'done "saved {self.file}"')
        self.finish(message=f"saved {self.file}")
        self.results(True)
        self.assertEqual([(row["path"], row["bytes"]) for row in self.events("saved")], [(str(self.file), 7)])
        self.assertEqual(self.end()["saved"], [str(self.file)])

    def test_V2_a_file_nobody_touched_is_not_saved(self):
        self.file.write_text("old")
        os.utime(self.file, (time.time() - 5,) * 2)
        second = 'done "saved ' + str(self.file) + '" '
        self.before_line(second, lambda: self.file.write_text("new"))
        self.done(f'done "saved {self.file}"', second)
        self.finish(message=f"saved {self.file}")
        self.results(AWAY, True)
        self.refusal("not_saved")
        self.assertEqual(self.end()["saved"], [str(self.file)])

    def test_V3_a_file_that_never_comes_ends_the_run(self):
        line = f'done "saved {self.file}"'
        self.done(line, line, line)
        result = self.error(None)
        self.assertIn(str(self.file), result.message)
        self.results(AWAY, ids=["c_000000000001"])
        self.assertEqual([row["code"] for row in self.events("error")], ["not_saved"])
        self.assertEqual(self.end()["saved"], [])

    def through_the_window(self, *more):
        front = Front()
        self.op.after = front.key
        self.with_client(front=front)
        self.launch([[f'type "{self.file}"', "press return", 'done "Bitti"'], *more], approve=BOTH)

    def test_V4_the_save_windows_file_counts_though_nobody_names_it(self):
        self.before_line('done "Bitti"', lambda: self.file.write_text("merhaba"))
        self.through_the_window()
        self.finish(message="Bitti")
        self.assertEqual(self.end()["saved"], [str(self.file)])

    def test_V4_and_is_missed_when_it_was_not_written(self):
        self.through_the_window(['done "Bitti"'])
        self.assertIn(str(self.file), self.error(None).message)

    def test_V5_holds_a_done_without_a_file(self):
        self.done('done "Bitti"')
        self.finish(message="Bitti")
        self.assertEqual(self.end().get("saved", []), [])

    def test_V5_holds_in_a_dry_run_nothing_is_looked_for(self):
        self.launch([[f'done "saved {self.file}"']], dry=True)
        self.finish(message=f"saved {self.file}")
        self.assertEqual(self.end().get("saved", []), [])

    def test_L10_end_has_it_and_summary_has_not(self):
        from runlog import summary
        self.before_line(f'done "saved {self.file}"', lambda: self.file.write_text("merhaba"))
        self.done(f'done "saved {self.file}"')
        self.finish(message=None)
        self.assertEqual(records(self.path)[-1]["saved"], [str(self.file)])
        self.assertNotIn("saved", summary(self.path))

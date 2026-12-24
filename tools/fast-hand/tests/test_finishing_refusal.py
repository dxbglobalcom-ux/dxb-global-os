"""Finishing pass: a refusal says which window it saw before and after, and what told it so (contract 9)."""
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from finishing_bench import FinishingRun


class Refusal(FinishingRun):
    def test_L11_a_refusal_names_both_windows(self):
        self.eye.set(front="files :1.5/a/1", title="dxb-bench", silent=())
        self.before_line("press a", lambda: self.eye.set(front="", title="x" * 200, silent=("slack",)))
        self.launch([["press a"]])
        self.finish()
        [row] = self.events("scene")
        self.assertEqual(row["why"], "front")
        self.assertEqual(row["before"], {"front": "files :1.5/a/1", "place": None, "title": "dxb-bench", "silent": []})
        self.assertEqual(row["after"], {"front": "", "place": None, "title": "x" * 60, "silent": ["slack"]})
        self.assertEqual(row["told_by"], "accessibility")

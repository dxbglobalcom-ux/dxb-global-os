"""Exercise the job reports as a source of construction recall, on the recall tests' synthetic commits."""
import importlib.util
from pathlib import Path
import subprocess
import unittest
from unittest.mock import patch

_spec = importlib.util.spec_from_file_location(
    "construction_recall_cases", Path(__file__).with_name("dxb-construction-recall.test.py"))
cases = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(cases)
memory, construction, git, write, address = cases.memory, cases.construction, cases.git, cases.write, cases.address
BOARD, ROW, CODE = cases.BOARD, cases.ROW, cases.CODE

CODEX_SUMMARY = "work/Codex/2026-01-01 - Sample review/Summary.md"
CODEX_EVIDENCE = "work/Codex/2026-01-01 - Sample review/Evidence.md"
JOB_REPORT = "work/jobs/20260101-sample-job/REPORT.md"
OZET = "work/Codex/2026-12-01 - Örnek çalışma özeti/Özet.md"

# The same synthetic holding and helpers as the recall cases, without running those cases a second time.
Fixture = type("Fixture", (unittest.TestCase,), {
    name: member for name, member in vars(cases.ConstructionRecall).items()
    if not name.startswith(("test_", "__"))})


class JobReports(Fixture):
    def commit_reports(self, reports):
        for path, text in reports.items():
            write(self.root, path, text)
            self.lines[path] = text.splitlines()
        git(self.root, "add", "--all")
        git(self.root, "commit", "-qm", "Synthetic reports")

    def test_committed_job_reports_are_sources_on_both_sides(self):
        self.reason = "unavailable: offline"
        self.commit_reports({
            CODEX_SUMMARY: "# Review\n\nThe Obsidian lantern dashboard keeps PRIVATE_SUMMARY notes.\n",
            CODEX_EVIDENCE: "# Evidence\n\nMarble heron sanctuary evidence PRIVATE_EVIDENCE.\n",
            JOB_REPORT: "# Report\n\nTangerine glacier pipeline measured PRIVATE_REPORT.\n",
            OZET: "# Özet\n\nCobalt meadow forecast çalışması PRIVATE_OZET.\n"})
        for phrase, target in (("obsidian lantern dashboard", CODEX_SUMMARY + ":3"),
                               ("tangerine glacier pipeline", JOB_REPORT + ":3"),
                               ("cobalt meadow forecast", OZET + ":3")):
            with self.subTest(target=target):
                result = self.ask(question=f"Where is the {phrase}?", proposal=f"Build a {phrase}")
                for side in ("question", "proposal"):
                    self.assertIn(target, result[side]["sources"])
        result = self.ask(question="marble heron sanctuary", proposal="marble heron sanctuary")
        for part in result.values():
            self.assertFalse(any(p.startswith(CODEX_EVIDENCE) for p in part["sources"]), part)

    def test_board_answer_keeps_its_place_ahead_of_reports(self):
        self.matches = {"copper": address("B42", self.lines)}
        before = self.ask(question="copper telescope inventory")["question"]
        self.commit_reports({JOB_REPORT: "# Report\n\nCopper telescope inventory counted PRIVATE_REPORT.\n"})
        after = self.ask(question="copper telescope inventory")["question"]
        self.assertEqual(after["owners"][0], "B42")
        self.assertTrue(after["sources"][0].startswith(BOARD + ":"))
        self.assertEqual(after["sources"][:len(before["sources"])], before["sources"])
        self.assertIn(JOB_REPORT + ":3", after["sources"])
        self.assertLess(after["sources"].index(ROW + ":1"), after["sources"].index(JOB_REPORT + ":3"))

    def test_failed_report_read_keeps_other_groups_and_warns(self):
        self.reason = "unavailable: offline"
        self.commit_reports({CODEX_SUMMARY: "# Review\n\nThe Obsidian lantern dashboard PRIVATE_SUMMARY.\n"})
        read = memory._read

        def failing(root, files, names):
            if names and all(construction.REPORT.fullmatch(n) for n in names):
                raise subprocess.TimeoutExpired("git", .35)
            return read(root, files, names)

        with patch.object(memory, "_read", failing):
            result = self.ask(question="obsidian lantern dashboard", proposal="granite dispatch queue")
        question, proposal = result["question"], result["proposal"]
        self.assertFalse(any(p.startswith(CODEX_SUMMARY) for p in question["sources"]))
        self.assertIn(CODE + ":2", proposal["sources"])
        for part in (question, proposal):
            self.assertRegex(" ".join(part["warnings"]), "timed out.*report")
        self.assertIn(CODEX_SUMMARY + ":3", self.ask(question="obsidian lantern dashboard")["question"]["sources"])


if __name__ == "__main__":
    unittest.main()

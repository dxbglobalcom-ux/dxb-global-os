"""Exercise the job reports as a source of construction recall, on the recall tests' synthetic commits."""
import importlib.util
from pathlib import Path
import re
import subprocess
from types import SimpleNamespace
import unittest
from unittest.mock import patch

_spec = importlib.util.spec_from_file_location(
    "construction_recall_cases", Path(__file__).with_name("dxb-construction-recall.test.py"))
cases = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(cases)
memory, construction, git, write, address = cases.memory, cases.construction, cases.git, cases.write, cases.address
BOARD, ROW, CODE, SPEC = cases.BOARD, cases.ROW, cases.CODE, cases.SPEC
import dxb_owner_index as owners
from dxb_owner_fixture import FakeEmbedder

CODEX_SUMMARY = "work/Codex/2026-01-01 - Sample review/Summary.md"
CODEX_EVIDENCE = "work/Codex/2026-01-01 - Sample review/Evidence.md"
JOB_REPORT = "work/jobs/20260101-sample-job/REPORT.md"
OZET = "work/Codex/2026-12-01 - Örnek çalışma özeti/Özet.md"
TAKI = "work/Codex/2026-12-20 - TakiGPT OS review/Summary.md"
NEWER_JOB = "work/jobs/20260301-newer-job/REPORT.md"
RECENT_JOB = "work/jobs/20261205-recent-job/REPORT.md"  # like TAKI, new enough for the reader's first read
HUGE = "work/Codex/2026-03-01 - Huge/Summary.md"
OVER_THE_CAP = ("filler " * 100 + "\n") * 800  # 560,800 bytes: more than one listed record may weigh
NOTHING = {"owners": [], "sources": [], "warnings": ["Committed records unavailable. Not searched."]}
WATCHED = "Who watches the quartz lighthouse survey?"
NAMED = (("question", "Where is the review of TakiGPT?"), ("question", "TakiGPT incelemesi nerede?"),
         ("proposal", "Use the review of TakiGPT."), ("proposal", "TakiGPT OS incelemesini kullanalım."))

# The same synthetic holding and helpers as the recall cases, without running those cases a second time.
Fixture = type("Fixture", (unittest.TestCase,), {
    name: member for name, member in vars(cases.ConstructionRecall).items()
    if not name.startswith(("test_", "__"))})


def timing_out_on(path):
    """A blob read that times out whenever `path` is among the blobs asked for."""
    read = memory._read

    def failing(root, files, names, **how):
        if path in names:
            raise subprocess.TimeoutExpired("git", .35)
        return read(root, files, names, **how)

    return patch.object(memory, "_read", failing)


def listed_without_size(path):
    """Git's listing with the size of `path` given as BAD, as for a blob that is lost while the tree is listed."""
    run = memory._git

    def listing(root, *args, data=b""):
        output = run(root, *args, data=data)
        if args[0] == "ls-tree":
            output = re.sub(rb"\d+(?=\t" + re.escape(path.encode()) + rb"\0)", b"BAD", output)
        return output

    return patch.object(memory, "_git", listing)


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
        with timing_out_on(CODEX_SUMMARY):
            result = self.ask(question="obsidian lantern dashboard", proposal="granite dispatch queue")
        question, proposal = result["question"], result["proposal"]
        self.assertFalse(any(p.startswith(CODEX_SUMMARY) for p in question["sources"]))
        self.assertIn(CODE + ":2", proposal["sources"])
        for part in (question, proposal):
            self.assertRegex(" ".join(part["warnings"]), "timed out.*report")
        self.assertIn(CODEX_SUMMARY + ":3", self.ask(question="obsidian lantern dashboard")["question"]["sources"])

    def test_report_is_found_by_its_distinctive_name(self):
        self.reason = "unavailable: offline"
        self.commit_reports({
            TAKI: "# TakiGPT OS review · 20 December 2026\n\nMeasured walnut PRIVATE_SUMMARY.\n",
            CODEX_SUMMARY: "# Sample review\n\nNothing PRIVATE_SUMMARY.\n" + "Walnut shelf PRIVATE_SUMMARY.\n\n" * 40,
            "work/Codex/2026-01-05 - Walnut/Summary.md": "# Notes\n\nMarble PRIVATE_SUMMARY.\n",
            JOB_REPORT: "# Report\n\nMeasured PRIVATE_REPORT.\n", NEWER_JOB: "# Report\n\nCounted PRIVATE_REPORT.\n"})
        for side, text in NAMED:
            with self.subTest(text=text):
                self.assertIn(TAKI + ":1", self.ask(**{side: text})[side]["sources"])
        part = self.ask(question="Taki adlı adamın kurduğu operating system ve dashboard videosu, TakiGPT",
                        english_question="The video and link about Taki's operating system and dashboard, TakiGPT")
        self.assertIn(TAKI + ":1", part["question"]["sources"])
        # A word several reports carry, a date, or a name word common in the indexed text names no report.
        for text in ("Where is the review?", "Where is the astra report of 2026-12-20?", "Where is the walnut?"):
            with self.subTest(text=text):
                sources = self.ask(question=text, proposal=text)["question"]["sources"]
                self.assertFalse(any(p.startswith("work/") for p in sources), sources)

    def test_slow_report_ranking_never_costs_a_canonical_result(self):
        self.matches = {"zebra": address("B42", self.lines)}
        self.commit_reports({JOB_REPORT: "# Report\n\nCopper telescope inventory counted PRIVATE_REPORT.\n"})
        now, rank = [0.0], construction.Passages.rank

        def slow(index, sentences):
            if any(pointer.startswith(JOB_REPORT) for pointer, _ in index.items):
                now[0] += 11  # past the deadline the two sides share
            return rank(index, sentences)

        with patch.object(construction.Passages, "rank", slow), \
                patch.object(construction, "time", SimpleNamespace(monotonic=lambda: now[0])):
            result = self.ask(question="copper telescope inventory", proposal="zebra crossing plan")
        proposal = result["proposal"]
        self.assertEqual(proposal["owners"], ["B42"])
        self.assertIn(ROW + ":1", proposal["sources"])
        self.assertFalse(any(p.startswith(JOB_REPORT) for p in proposal["sources"]))
        self.assertRegex(" ".join(proposal["warnings"]), "reports not searched")
        self.assertTrue(any(p.startswith(BOARD + ":") for p in result["question"]["sources"]))

    def test_excluded_report_folders_stay_out_behind_plural_or_invisible_characters(self):
        self.reason = "unavailable: offline"
        decomposed = "work/Codex/2026-01-04 - Sample/O\u0308zet.md"
        hidden = {"work/Codex/2026-01-02 - old-builds/Summary.md": "velvet anchor ledger",
                  "work/Codex/2026-01-03 - arch\u200bive notes/Summary.md": "crimson harbor signal"}
        self.commit_reports({decomposed: "# Özet\n\nCobalt meadow forecast PRIVATE_OZET.\n",
                             **{p: f"# Notes\n\nThe {t} PRIVATE_SUMMARY.\n" for p, t in hidden.items()}})
        self.assertIn(decomposed + ":3", self.ask(question="cobalt meadow forecast")["question"]["sources"])
        for path, phrase in hidden.items():
            with self.subTest(path=path):
                sources = self.ask(question=f"Where is the {phrase}?")["question"]["sources"]
                self.assertFalse(any(p.startswith(path) for p in sources), sources)

    def test_report_budget_keeps_the_newest_and_warns(self):
        self.reason = "unavailable: offline"
        middle, newest = "work/Codex/2026-02-01 - Middle/Summary.md", "work/Codex/2026-03-01 - Newest/Summary.md"
        texts = {JOB_REPORT: "# Report\n\nTangerine glacier pipeline PRIVATE_REPORT.\n",
                 middle: "# Notes\n\nObsidian lantern dashboard PRIVATE_SUMMARY.\n",
                 newest: "# Notes\n\nCobalt meadow forecast PRIVATE_SUMMARY.\n"}
        self.commit_reports(texts)
        phrases = {JOB_REPORT: "tangerine glacier pipeline", middle: "obsidian lantern dashboard",
                   newest: "cobalt meadow forecast"}
        for budget, kept in (({"REPORT_FILES": 2}, {middle, newest}),
                             ({"REPORT_BYTES": len(texts[newest]) + 5}, {newest})):
            construction._snapshot.cache_clear()
            with self.subTest(budget=budget), patch.multiple(construction, create=True, **budget):
                for path, phrase in phrases.items():
                    part = self.ask(question=phrase)["question"]
                    self.assertEqual(path + ":3" in part["sources"], path in kept, (path, part))
                    self.assertRegex(" ".join(part["warnings"]), "incomplete in job reports")
                self.assertEqual(construction._snapshot.cache_info().currsize, 1)  # a cut is no retry

    def recent_reports(self):
        """Commit two reports the reader's first read takes; the answer the board and they give together."""
        self.matches = {"copper": address("B42", self.lines)}
        self.commit_reports({TAKI: "# Review\n\nCopper telescope inventory reviewed PRIVATE_SUMMARY.\n",
                             RECENT_JOB: "# Report\n\nCopper telescope inventory counted PRIVATE_REPORT.\n"})
        whole = self.ask(question="copper telescope inventory")["question"]
        self.assertEqual(whole["owners"], ["B42"])
        self.assertEqual(whole["sources"][-2:], [TAKI + ":3", RECENT_JOB + ":3"])
        self.assertIn(ROW + ":1", whole["sources"][:-2])
        self.assertEqual(whole["warnings"], [])
        construction._snapshot.cache_clear()
        return whole

    def lost_blob(self, path):
        """Take the committed blob of `path` out of the object store until the context ends."""
        oid = memory._git(self.root, "rev-parse", "HEAD:" + path).strip().decode()
        stored = self.root / ".git/objects" / oid[:2] / oid[2:]
        held = stored.rename(stored.with_name("held"))
        self.addCleanup(lambda: held.exists() and held.rename(stored))
        return held, stored

    def test_report_failure_in_the_first_read_leaves_the_canonical_answer(self):
        whole = self.recent_reports()
        with timing_out_on(TAKI):
            part = self.ask(question="copper telescope inventory")["question"]
        self.assertEqual(part, {"owners": ["B42"], "sources": whole["sources"][:-2],
                                "warnings": ["Git read timed out. Search incomplete in job reports"]})
        self.assertEqual(self.ask(question="copper telescope inventory")["question"], whole)

    def test_missing_report_object_leaves_the_canonical_answer(self):
        whole = self.recent_reports()
        held, stored = self.lost_blob(RECENT_JOB)
        part = self.ask(question="copper telescope inventory")["question"]
        self.assertEqual(part, {"owners": ["B42"], "sources": whole["sources"][:-2],
                                "warnings": ["Committed records unavailable. Search incomplete in job reports"]})
        held.rename(stored)
        self.assertEqual(self.ask(question="copper telescope inventory")["question"], whole)

    def test_canonical_read_failure_still_searches_nothing(self):
        self.recent_reports()
        with timing_out_on(BOARD):
            part = self.ask(question="copper telescope inventory")["question"]
        self.assertEqual(part, {"owners": [], "sources": [], "warnings": ["Git read timed out. Not searched."]})
        self.lost_blob(BOARD)
        part = self.ask(question="copper telescope inventory")["question"]
        self.assertEqual(part, {"owners": [], "sources": [],
                                "warnings": ["Committed records unavailable. Not searched."]})

    def watched_by_the_owner_layer(self):
        """The owner layer itself instead of the fixture's fixed answer, with no index yet: the lookup builds one.

        Returns the board's own answer to WATCHED, which only row B42 (board line 7) is about."""
        self.owners.stop()
        fake = FakeEmbedder()
        for name, value in (("embed", fake), ("revisions", fake.revisions), ("_spawn", lambda root, lock: None)):
            swap = patch.object(owners, name, value)
            swap.start()
            self.addCleanup(swap.stop)
        self.commit_reports({TAKI: "# Review\n\nQuartz lighthouse survey reviewed PRIVATE_SUMMARY.\n",
                             RECENT_JOB: "# Report\n\nQuartz lighthouse survey counted PRIVATE_REPORT.\n"})
        return {"owners": ["B42"], "sources": [BOARD + ":7", ROW + ":1"]}

    def test_report_timeout_never_reaches_a_rebuild_of_the_owner_index(self):
        board = self.watched_by_the_owner_layer()
        with timing_out_on(TAKI):
            part = self.ask(question=WATCHED)["question"]
        self.assertEqual(part, {**board, "warnings": ["Git read timed out. Search incomplete in job reports"]})
        self.assertEqual(self.ask(question=WATCHED)["question"], {
            "owners": ["B42"], "sources": [*board["sources"], TAKI + ":3", RECENT_JOB + ":3"], "warnings": []})

    def test_missing_report_object_never_reaches_a_rebuild_of_the_owner_index(self):
        board = self.watched_by_the_owner_layer()
        self.lost_blob(RECENT_JOB)
        part = self.ask(question=WATCHED)["question"]
        self.assertEqual(part, {**board,
                                "warnings": ["Committed records unavailable. Search incomplete in job reports"]})

    def test_spec_listed_without_a_size_still_searches_nothing(self):
        self.recent_reports()
        self.lost_blob(SPEC)
        self.assertEqual(self.ask(question="copper telescope inventory")["question"], NOTHING)

    def test_oversized_spec_listed_without_a_size_is_not_indexed(self):
        self.commit_reports({SPEC: "# Piece 27\n\nQuartz lighthouse survey PRIVATE_SPEC.\n\n" + OVER_THE_CAP})
        sources = self.ask(question="quartz lighthouse survey")["question"]["sources"]
        self.assertFalse(any(p.startswith(SPEC) for p in sources), sources)
        construction._snapshot.cache_clear()
        with listed_without_size(SPEC):
            self.assertEqual(self.ask(question="quartz lighthouse survey")["question"], NOTHING)

    def test_oversized_report_listed_without_a_size_is_not_indexed_and_costs_no_other(self):
        self.commit_reports({JOB_REPORT: "# Report\n\nTangerine glacier pipeline PRIVATE_REPORT.\n",
                             HUGE: "# Notes\n\nCobalt meadow forecast PRIVATE_SUMMARY.\n\n" + OVER_THE_CAP})
        with listed_without_size(HUGE):
            for phrase, found in (("cobalt meadow forecast", []), ("tangerine glacier pipeline", [JOB_REPORT + ":3"])):
                part = self.ask(question=phrase)["question"]
                self.assertEqual([p for p in part["sources"] if p.startswith("work/")], found)
                self.assertEqual(part["warnings"], [])


if __name__ == "__main__":
    unittest.main()

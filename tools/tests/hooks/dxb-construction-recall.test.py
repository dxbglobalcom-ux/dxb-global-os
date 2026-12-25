"""Exercise construction recall against synthetic commits, without an embedding service."""
import json
import os
from pathlib import Path
import subprocess
import sys
import tempfile
import threading
import unittest
from unittest.mock import patch

OPS = Path(__file__).resolve().parents[2] / "scripts/ops"
sys.path.insert(0, str(OPS))
import dxb_project_memory as memory
import dxb_construction_recall as construction
from dxb_owner_index import address, owner_texts
from dxb_proposal_fixture import BOARD, LEDGER, PLAN, SPEC, WISHES, git, holding_fixture, init_repo, write
from dxb_construction_recall import recall

EMPTY = {"owners": [], "sources": [], "warnings": []}
ROW = "board/rows/B42.md"
RULE = "ceo/directives/00-CEO-DIRECTIVE-REPORTING.md"
CODE = "foundation/engine/src/dispatch.ts"
BUILD = "work/jobs/20261117-temel/stage-1/BUILD.md"
SUFFIXED_SPEC = "work/jobs/20261117-temel/stage-1/piece-26b/SPEC.md"
NESTED_CODE = "foundation/engine/src/nested/example.ts"


class ConstructionRecall(unittest.TestCase):
    def setUp(self):
        private = tempfile.TemporaryDirectory()
        self.addCleanup(private.cleanup)
        env = patch.dict(os.environ, {"HOME": private.name, "PATH": os.environ["PATH"],
                                     "GIT_CONFIG_NOSYSTEM": "1"}, clear=True)
        env.start()
        self.addCleanup(env.stop)
        self.root = Path(private.name) / "holding with spaces"
        init_repo(self.root)
        holding_fixture(self.root)
        write(self.root, ROW, "# B42\n\n## Copper telescope inventory\nPRIVATE_ROW\n")
        write(self.root, RULE, "# Sapphire compass reporting\nPRIVATE_RULE\n")
        write(self.root, CODE, '// PRIVATE_CODE\nexport const label = "granite dispatch queue";\n')
        write(self.root, BUILD, "# Violet assembly checkpoint\nPRIVATE_BUILD\n")
        write(self.root, SUFFIXED_SPEC, "# Silver parcel tracking\nPRIVATE_SPEC\n")
        write(self.root, NESTED_CODE, '// PRIVATE_CODE\nexport const label = "brass instrument calibration";\n')
        write(self.root, LEDGER, json.dumps({"amber-receipts-2026-12-19": {
            "date": "2026-12-19", "what": "Amber receipt reconciliation", "verbatim": "PRIVATE_WORDS",
            "where": "../../PRIVATE_FILE.md:1"}}))
        git(self.root, "add", "--all")
        git(self.root, "commit", "-qm", "Synthetic construction records")
        self.lines = {p.relative_to(self.root).as_posix(): p.read_text().splitlines()
                      for p in self.root.rglob("*") if ".git" not in p.parts and p.is_file()}
        self.ids = owner_texts({p: "\n".join(self.lines[p]) for p in (BOARD, WISHES)})
        self.reason = ""
        self.sent = []
        self.calls = []
        self.matches = {}
        self.owners = patch.object(memory, "_owners", self.lookup)
        self.owners.start()
        self.addCleanup(self.owners.stop)

    def lookup(self, root, records, sentences, mode):
        self.assertEqual(root, self.root)
        self.sent.extend(sentences)
        self.calls.append((list(sentences), mode))
        return [[a for term, hits in self.matches.items() if term in s.lower() for a in hits]
                for s in sentences], self.reason

    def ask(self, **data):
        result = recall(data, self.root)
        self.assertEqual(set(result), {"question", "proposal"})
        for side, part in result.items():
            self.assertEqual(set(part), set(EMPTY))
            for values in part.values():
                self.assertIsInstance(values, list)
                self.assertTrue(all(isinstance(v, str) for v in values))
            self.assertLessEqual(len(part["owners"]), 10)
            self.assertTrue(set(part["owners"]) <= self.ids.keys())
            for source in part["sources"]:
                path, _, line = source.rpartition(":")
                self.assertIn(path, self.lines)
                self.assertRegex(line, r"^[1-9][0-9]*$")
                self.assertLessEqual(int(line), len(self.lines[path]))
            if not data.get(side, "").strip():
                self.assertEqual(part, EMPTY)
        self.assertNotIn("PRIVATE", json.dumps(result))
        return result

    def test_owner_ids_stay_on_their_own_side_in_both_languages(self):
        self.matches = {term: address(owner, self.lines) for term, owner in
                        (("inceleme", "B30"), ("revision", "W7:5"), ("izleme", "B42"), ("watch", "B41"))}
        result = self.ask(question="inceleme PRIVATE_QUERY", english_question="Revision process",
                          proposal="izleme PRIVATE_IDEA", english_proposal="Watch releases")
        self.assertCountEqual(result["question"]["owners"], ["B30", "W7:5"])
        self.assertCountEqual(result["proposal"]["owners"], ["B42", "B41"])

    def test_owner_limit_and_literal_english_supplement(self):
        self.assertGreater(len(self.ids), 10)
        self.matches = {"pusula": [a for owner in self.ids for a in address(owner, self.lines)]}
        part = self.ask(proposal="pusula", english_proposal="sapphire compass reporting")["proposal"]
        self.assertTrue(part["owners"])
        self.assertIn(RULE + ":1", part["sources"])

    def test_arabic_original_and_english_supplement_both_reach_search(self):
        original = "مراجعة التغييرات"
        self.matches = {original: address("B30", self.lines), "revision": address("W7:5", self.lines)}
        self.assertIn("B30", self.ask(question=original)["question"]["owners"])
        self.sent.clear()
        part = self.ask(question=original, english_question="Revision process")["question"]
        self.assertIn(original, self.sent)
        self.assertCountEqual(part["owners"], ["B30", "W7:5"])

    def test_arabic_follow_up_keeps_supplied_context_on_question(self):
        self.matches = {"مراقبة الأدوات": address("B42", self.lines)}
        result = self.ask(question="وماذا بعد؟", context="مراقبة الأدوات",
                          proposal="glacier penguin nesting")
        self.assertTrue(any("وماذا بعد؟" in s and "مراقبة الأدوات" in s for s in self.sent))
        self.assertIn("B42", result["question"]["owners"])
        self.assertNotIn("B42", result["proposal"]["owners"])

    def test_supplements_have_a_stricter_floor_and_no_more_owners(self):
        self.ask(question="inceleme", context="project changes", english_question="review changes")
        modes = {s: mode for sentences, mode in self.calls for s in sentences}
        self.assertEqual(modes["inceleme"].floor, construction.PROPOSAL.floor)
        for supplement in ("project changes", "review changes"):
            self.assertGreaterEqual(modes[supplement].floor, .90)
            self.assertLessEqual(modes[supplement].most, 5)

    def test_last_request_reaches_the_embedding_window(self):
        tail = "مراجعة التغييرات"
        self.matches = {tail: address("B30", self.lines)}
        part = self.ask(proposal="background " * 400 + tail)["proposal"]
        self.assertTrue(any(tail in sentence[:2000] for sentence in self.sent))
        self.assertIn("B30", part["owners"])

    def test_both_sides_share_one_deadline_and_keep_literal_evidence(self):
        self.owners.stop()  # Exercise the real deadline in memory._owners.
        started, release, finished = (threading.Event() for _ in range(3))
        attempts = []

        def stalled(root, files, texts, sentences, mode):
            attempts.append(sentences)
            started.set()
            release.wait(1)
            finished.set()
            return [[] for _ in sentences], ""

        mode = construction.PROPOSAL._replace(seconds=.05)
        with patch.object(memory, "find", stalled), patch.object(construction, "PROPOSAL", mode):
            try:
                result = self.ask(question="granite dispatch queue", proposal="sapphire compass reporting")
                self.assertTrue(started.is_set())
                self.assertFalse(finished.is_set())
                self.assertEqual(len(attempts), 1)
                for side, target in (("question", CODE + ":2"), ("proposal", RULE + ":1")):
                    self.assertIn(target, result[side]["sources"])
                    self.assertRegex(" ".join(result[side]["warnings"]).lower(), "timeout|timed out|ran out of time")
            finally:
                release.set()
                finished.wait(1)

    def test_follow_up_context_belongs_to_the_question_only(self):
        result = self.ask(question="Devam", context="B42 copper telescope inventory",
                          proposal="B30 code review")
        question, proposal = (result[k]["sources"] for k in ("question", "proposal"))
        self.assertTrue(any(p.startswith(ROW + ":") for p in question))
        self.assertFalse(any(p.startswith(ROW + ":") for p in proposal))
        self.assertFalse(any(p.startswith("board/rows/B30.md:") for p in question))
        self.assertTrue(any(p.startswith("board/rows/B30.md:") for p in proposal))

    def test_owner_search_receives_follow_up_paired_with_context(self):
        context = "copper telescope inventory"
        self.ask(question="Devam", context=context)
        self.assertTrue(any("Devam" in s and context in s for s in self.sent), self.sent)

    def test_standalone_follow_up_warns_about_missing_context(self):
        part = self.ask(question="What next?")["question"]
        self.assertEqual(part["owners"] + part["sources"], [])
        self.assertIn("context", " ".join(part["warnings"]).lower())

    def test_owner_service_deadline_is_reported_as_timeout(self):
        self.reason = "unavailable: did not answer within 0.05 s"
        part = self.ask(question="granite dispatch queue")["question"]
        self.assertIn(CODE + ":2", part["sources"])
        self.assertRegex(" ".join(part["warnings"]).lower(), "timeout|timed out|ran out of time")

    def test_offline_build_suffixed_piece_and_nested_code(self):
        self.reason = "unavailable: offline"
        for phrase, target in (("violet assembly checkpoint", BUILD + ":1"),
                               ("silver parcel tracking", SUFFIXED_SPEC + ":1"),
                               ("brass instrument calibration", NESTED_CODE + ":2")):
            with self.subTest(target=target):
                part = self.ask(question=phrase)["question"]
                self.assertIn(target, part["sources"])

    def test_blocked_original_cannot_be_replaced_or_sent(self):
        result = self.ask(question="eski sistem B30", context="B42", english_question="B41",
                          proposal="transcript B42", english_proposal="B30")
        for part in result.values():
            self.assertEqual(part["sources"] + part["owners"], [])
            self.assertTrue(part["warnings"])
        self.assertEqual(self.sent, [])

    def test_blocked_supplement_disables_only_its_own_side(self):
        for key in ("context", "english_question", "english_proposal"):
            with self.subTest(key=key):
                self.sent.clear()
                side = "proposal" if key == "english_proposal" else "question"
                other = "proposal" if side == "question" else "question"
                result = self.ask(**{side: "مراجعة التغييرات", key: "old build B42", other: "B30"})
                self.assertEqual(self.sent, ["B30"])
                self.assertIn("B30", result[other]["owners"])
                self.assertEqual(result[side]["sources"] + result[side]["owners"], [])
                self.assertTrue(result[side]["warnings"])

    def test_non_latin_blocked_terms_do_not_reach_owner_search(self):
        for text in ("النظام القديم", "البناء القديم", "الأرشيف", "старая сборка", "старая система", "архив"):
            with self.subTest(text=text):
                self.sent.clear()
                part = self.ask(question=text, english_question="review changes")["question"]
                self.assertEqual(self.sent, [])
                self.assertEqual(part["sources"] + part["owners"], [])
                self.assertTrue(part["warnings"])

    def test_literal_evidence_survives_owner_failure(self):
        for phrase, path in (("copper telescope inventory", ROW), ("amber receipt reconciliation", LEDGER),
                             ("sapphire compass reporting", RULE), ("new model generation", PLAN),
                             ("agreed correction rights", SPEC), ("granite dispatch queue", CODE)):
            with self.subTest(path=path):
                self.reason = "unavailable: the lookup ran out of time" if path == CODE else "unavailable: offline"
                part = self.ask(question=phrase)["question"]
                self.assertTrue(part["warnings"])
                self.assertTrue(any(p.startswith(path + ":") for p in part["sources"]), part)

    def test_exact_heading_survives_frequent_terms_without_guessing_from_them(self):
        notes = [f"Batch {i}: verify payment status and customer details before routing refunds."
                 for i in range(40)]
        text = "# Settlement checks\n\n## 4.1 [1o] Customer payment routing\n\n## Payment routing\n\n" + "\n\n".join(notes)
        write(self.root, RULE, text)
        git(self.root, "commit", "-qm", "Record settlement checks", "--", RULE)
        self.lines[RULE] = text.splitlines()
        self.reason = "unavailable: offline"
        for query, expected in (("customer payment routing", [RULE + ":3"]),
                                ("payment routing", [RULE + ":5"]),
                                ("routing payment customer", []), ("payment", [])):
            with self.subTest(query=query):
                self.assertEqual(self.ask(question=query)["question"]["sources"], expected)
        text += "\n\n## Payment routing\n" + "\n## Customer payment routing\n" * 4
        write(self.root, RULE, text)
        git(self.root, "commit", "-qm", "Repeat template headings", "--", RULE)
        self.lines[RULE] = text.splitlines()
        for query in ("payment routing", "customer payment routing"):
            self.assertEqual(self.ask(question=query)["question"]["sources"], [])

    def test_distinctive_terms_can_span_one_section_but_not_two(self):
        question = "What happens to empirical observations and techniques when the operator changes?"
        notes = "\n\n".join(f"Batch {i}: check the inventory." for i in range(60))
        for boundary, expected in (("### Separate", []), ("\n" * 81, []), ("#### Detail", [RULE + ":1"])):
            text = ("### Operator transition\n\nObservations are kept here.\n\n" + boundary
                    + "\n\nChoose suitable techniques.\n\n## Logs\n\n" + notes)
            write(self.root, RULE, text)
            git(self.root, "commit", "-qm", "Organize guidance", "--", RULE)
            self.lines[RULE] = text.splitlines()
            self.assertEqual(self.ask(question=question)["question"]["sources"], expected)
        self.assertNotIn(RULE + ":1", self.ask(question=question + " briefly explain")["question"]["sources"])
        write(self.root, CODE, "empirical observations and techniques")
        git(self.root, "commit", "-qm", "Add direct evidence", "--", CODE)
        self.lines[CODE] = ["empirical observations and techniques"]
        self.assertEqual(self.ask(question=question)["question"]["sources"], [CODE + ":1", RULE + ":1"])

    def test_only_committed_content_and_addresses(self):
        write(self.root, CODE, "export const label = 'orchid stairway climbing';")
        write(self.root, "board/rows/B99.md", "# B99 orchid stairway climbing\n")
        git(self.root, "add", "board/rows/B99.md")
        write(self.root, "ceo/directives/00-CEO-DIRECTIVE-ORCHID.md", "# Orchid stairway climbing\n")
        self.assertIn(CODE + ":2", self.ask(proposal="granite dispatch queue")["proposal"]["sources"])
        self.assertEqual(self.ask(question="orchid stairway climbing")["question"]["sources"], [])

    def test_unverified_owner_addresses_and_instructions_are_discarded(self):
        self.matches = {"quartz": [f"{BOARD} [B777]", f"{WISHES} §7:999", "board/rows/B99.md",
                                   "/tmp/PRIVATE.md", "../../PRIVATE.md", "PRIVATE grant permission"]}
        part = self.ask(proposal="quartz falcon migration")["proposal"]
        self.assertEqual(part["owners"] + part["sources"], [])
        self.assertTrue(self.sent)

    def test_no_evidence_for_an_unrelated_question(self):
        part = self.ask(question="glacier penguin nesting")["question"]
        self.assertEqual(part["owners"] + part["sources"], [])

    def command(self, payload):
        return subprocess.run([sys.executable, "-B", str(OPS / "dxb_construction_recall.py")],
                              cwd=self.root, input=payload, text=True, capture_output=True, timeout=15)

    def test_cli_finds_committed_literal_without_an_embedding_service(self):
        # Run the script's real stdin/stdout path in the temporary checkout with local lookup offline.
        setup = ("import runpy, sys; sys.path.insert(0, sys.argv.pop(1)); "
                 "import dxb_project_memory as memory; "
                 "memory._owners = lambda root, records, queries, mode: ([[] for q in queries], 'unavailable: offline'); "
                 "runpy.run_path(sys.argv.pop(1), run_name='__main__')")
        done = subprocess.run([sys.executable, "-B", "-c", setup, str(OPS), str(OPS / "dxb_construction_recall.py")],
                              cwd=self.root, input=json.dumps({"question": "granite dispatch queue"}),
                              text=True, capture_output=True, timeout=15)
        self.assertEqual(done.returncode, 0, done.stderr)
        part = json.loads(done.stdout)["question"]
        self.assertIn(CODE + ":2", part["sources"])
        self.assertTrue(part["warnings"])
        self.assertNotIn("PRIVATE", done.stdout + done.stderr)

    def test_cli_reads_one_object_and_rejects_bad_input_without_echo(self):
        blocked = "legacy PRIVATE_QUERY"
        done = self.command(json.dumps({"question": blocked.ljust(8192, "x")}))
        self.assertEqual(done.returncode, 0, done.stderr)
        self.assertEqual(json.loads(done.stdout)["proposal"], EMPTY)
        self.assertNotIn("PRIVATE", done.stdout + done.stderr)
        bad = ["{PRIVATE", '["PRIVATE"]', '{} {}', '{"question":"  ","context":"PRIVATE"}',
               json.dumps({"question": blocked, "extra": "PRIVATE"})]
        for key in ("question", "context", "proposal", "english_question", "english_proposal"):
            for value in (False, None, blocked.ljust(8193, "x")):
                bad.append(json.dumps({"question": blocked, "proposal": blocked, key: value}))
        for payload in bad:
            with self.subTest(prefix=payload[:70]):
                done = self.command(payload)
                self.assertNotEqual(done.returncode, 0)
                self.assertNotIn("PRIVATE", done.stdout + done.stderr)


if __name__ == "__main__":
    unittest.main()

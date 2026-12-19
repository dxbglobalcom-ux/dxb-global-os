"""Subject lookup for his question and for the idea about to be proposed. Synthetic Git fixtures only.

Run with python3 -B tools/tests/hooks/dxb-proposal.test.py.
"""
import io
import json
import os
from pathlib import Path
import subprocess
import sys
import tempfile
import time
import unittest
from unittest.mock import patch
import uuid

OPS = Path(__file__).resolve().parents[2] / "scripts/ops"
sys.path.insert(0, str(OPS))
from dxb_project_memory import project_references, proposal_references
from dxb_proposal_fixture import (BOARD, LEDGER, LEDGER_ROWS, PLAN, PLAN_TEXT, ROW_FILES, SPEC, WATCH, git,
                                 holding_fixture, init_repo, write)


class SubjectLookup(unittest.TestCase):
    def setUp(self):
        private = tempfile.TemporaryDirectory()
        self.addCleanup(private.cleanup)
        self.root = Path(private.name) / "holding with spaces"
        self.root.mkdir()
        env = patch.dict(os.environ, {"HOME": private.name, "PATH": os.environ["PATH"],
                                     "GIT_CONFIG_NOSYSTEM": "1"}, clear=True)
        env.start()
        self.addCleanup(env.stop)
        init_repo(self.root)
        holding_fixture(self.root)

    def hints(self, prompt):
        return project_references(prompt, self.root)

    def assertPrivate(self, result):
        self.assertNotIn("PRIVATE", result)
        self.assertNotIn("rüya", result)
        self.assertNotIn("Hiç", result)

    def test_his_turkish_wording_reaches_the_english_owner(self):
        line = PLAN_TEXT.splitlines().index(next(l for l in PLAN_TEXT.splitlines() if "[1b · B41]" in l)) + 1
        offer = ROW_FILES["board/rows/B84.md"].splitlines().index(
            next(l for l in ROW_FILES["board/rows/B84.md"].splitlines() if "incomplete offer" in l)) + 1
        cases = (
            ("Dreaming", ["C39", "b64-decision18-one-dream-holding-wide-2026-10-14"]),
            ("Holding kendi hatalarından ders çıkararak kendini geliştirsin", ["C39"]),
            ("kendi hatalarından ders çıkarsın", ["C39"]),
            ("Her gece çalışanların işlerini inceleyip tekrarlayan hataları bulalım", ["C39"]),
            ("Ölçerek iyileştiren bir döngü kuralım: daha iyiyse tut, kötüyse geri al", ["C40"]),
            ("yeni model geldiğinde kuralları yeniden deneyelim", [f"{PLAN}:{line} [1b · B41]"]),
            ("müşteri bir düzeltme isterse ne olur", [f"{SPEC} §7.1"]),
            ("Teslimden sonra müşteri bir şeyi daha farklı yap derse ne yapacağız?", [f"{SPEC} §7.1"]),
            ("Kullandığımız araçların yeni sürümlerini ve daha iyi alternatiflerini izleyelim", ["B42", WATCH]),
            ("Eksik bir teklif müşteriye gitmesin", [f"board/rows/B84.md:{offer}"]),
        )
        for prompt, expected in cases:
            with self.subTest(prompt=prompt):
                result = self.hints(prompt)
                for pointer in expected:
                    self.assertIn(pointer, result)
                self.assertPrivate(result)

    def test_an_auditor_proposal_reaches_its_owner_and_the_related_owners(self):
        auditor = ROW_FILES["board/rows/B41.md"].splitlines().index(
            next(l for l in ROW_FILES["board/rows/B41.md"].splitlines() if "only proposes" in l)) + 1
        result = self.hints("Çalışma yöntemlerimizi güncel tutacak bir denetçi kuralım")
        self.assertIn(f"board/rows/B41.md:{auditor}", result)
        self.assertIn("notes-pruned-proposing-auditor-2026-12-19", result)
        self.assertNotIn("B30", result)
        self.assertPrivate(result)

    def test_each_subject_names_its_owner_not_only_an_umbrella(self):
        result = self.hints("Kullandığımız araçların yeni sürümlerini ve daha iyi alternatiflerini izleyelim")
        self.assertIn(f"{BOARD} [B42]", result)
        for other in ("[C39]", "[B84]", "[B50]", "[B60]"):
            self.assertNotIn(other, result)

    def test_overlap_alone_reaches_nothing(self):
        for prompt in ("Biraz dışarı çıkıyorum, birazdan dönerim",
                       "Dışarıdayım, akşam konuşuruz",
                       "Muhasebenin yıllık mali denetimi ne zaman?",
                       "Müşteri adresini değiştirmek istiyor",
                       "Müşteri yeni telefon numarasını gönderdi"):
            with self.subTest(prompt=prompt):
                self.assertEqual(self.hints(prompt), "")
        # A single generic word never names a subject. A decision label may still match it by name.
        for prompt in ("araç", "müşteri", "denetim", "yeni", "model", "izle", "hata"):
            with self.subTest(prompt=prompt):
                result = self.hints(prompt)
                for address in (f"{BOARD} [", "board/rows/", "§", f"{PLAN}:"):
                    self.assertNotIn(address, result)

    def test_a_lone_client_label_does_not_answer_for_another_subject(self):
        rows = {**LEDGER_ROWS, "client-reception-office-2026-12-18": {
            "date": "2026-12-18", "what": "Clients are received by one office.", "verbatim": "Böyle istiyor."}}
        write(self.root, LEDGER, json.dumps(rows))
        git(self.root, "commit", "-qam", "Synthetic client office")
        self.assertEqual(self.hints("Müşteri adresini değiştirmek istiyor"), "")
        for prompt in ("Müşteri", "Müşteriler kimde olacaktı?"):
            with self.subTest(prompt=prompt):
                self.assertIn("client-reception-office-2026-12-18", self.hints(prompt))

    def test_folding_never_shifts_an_address(self):
        body = ROW_FILES["board/rows/B41.md"].replace("PRIVATE_HISTORY supply chain.",
                                                        "PRIVATE_HISTORY " + "x\u0307" * 400)
        write(self.root, "board/rows/B41.md", body)
        git(self.root, "commit", "-qam", "Synthetic combining dots")
        auditor = body.splitlines().index(next(l for l in body.splitlines() if "only proposes" in l)) + 1
        result = self.hints("Çalışma yöntemlerimizi güncel tutacak bir denetçi kuralım")
        self.assertIn(f"board/rows/B41.md:{auditor}", result)
        self.assertNotIn("board/rows/B41.md:3", result)

    def test_absent_and_uncommitted_sources_are_never_returned(self):
        write(self.root, "work/jobs/20261201-uncommitted/PLAN.md", "# B42 draft watch plan")
        write(self.root, "board/rows/B99.md", "## 2026-12-01 — tool version watch\nnew versions of tools")
        write(self.root, "board/rows/B42.md", "## 2026-12-18 — tool versions watched in the world\nwatch")
        git(self.root, "add", "board/rows/B99.md")
        result = self.hints("Kullandığımız araçların yeni sürümlerini ve daha iyi alternatiflerini izleyelim")
        self.assertIn("[B42]", result)
        self.assertNotIn("20261201-uncommitted", result)
        self.assertNotIn("B99", result)
        self.assertNotIn("board/rows/B42.md:3", result)

    def test_follow_up_and_blocked_queries_keep_their_old_behaviour(self):
        self.assertEqual(self.hints("Devam"), "")
        self.assertEqual(self.hints("Eski sistem dreaming nasıldı?"), "")
        self.assertEqual(self.hints("dreaming transcript"), "")

    def test_many_subjects_stay_within_the_byte_budget(self):
        prompt = " ".join(["Dreaming, araçların yeni sürümleri, eksik teklif, müşteri düzeltmesi, denetçi, "
                           "yeni model gelince kuralları deneyelim, ölçerek iyileştiren döngü."] * 20)
        result = self.hints(prompt)
        self.assertTrue(result)
        self.assertLessEqual(len(result.encode()), 2300)
        self.assertPrivate(result)

    def test_a_consultation_shows_the_proposal_lookup_once(self):
        advice = self.hints("Sence araçların yeni sürümlerini izlemek için ne yapalım?")
        self.assertEqual(advice.count("--proposal"), 1)
        for prompt in ("B42 ne oldu?", "Dreaming"):
            self.assertNotIn("--proposal", self.hints(prompt))


class ProposalLookup(unittest.TestCase):
    setUp = SubjectLookup.setUp

    def test_question_and_proposal_are_looked_up_apart(self):
        result = proposal_references(
            "Kod incelemesini kim yapıyor?",
            "Kullandığımız araçların yeni sürümlerini ve daha iyi alternatiflerini izleyen bir bekçi kuralım.",
            self.root)
        question, proposal = result.split("\nProposal:", 1)
        self.assertTrue(question.startswith("Question:"))
        self.assertIn("[B30]", question)
        self.assertNotIn("[B42]", question)
        self.assertIn("[B42]", proposal)
        self.assertNotIn("[B30]", proposal)
        self.assertNotIn("PRIVATE", result)
        for part in (question, proposal):
            self.assertLessEqual(len(part.encode()), 2400)

    def test_an_unknown_proposal_is_inconclusive_not_a_refusal(self):
        result = proposal_references("Kod incelemesini kim yapıyor?", "Kırmızı bir buton koyalım.", self.root)
        self.assertIn("[B30]", result)
        self.assertIn("Proposal: no committed pointer found", result)
        self.assertIn("inconclusive", result)
        self.assertEqual(proposal_references("", "", self.root), "")
        self.assertEqual(proposal_references(None, 5, self.root), "")
        self.assertNotIn("PRIVATE", proposal_references("x" * 9000, "Dreaming", self.root))

    def test_command_reads_json_from_stdin_and_never_blocks(self):
        command = ["python3", "-B", str(OPS / "dxb_project_memory.py"), "--proposal"]
        payload = json.dumps({"question": "Kod incelemesini kim yapıyor?",
                              "proposal": "Her gece çalışanların tekrarlayan hatalarını bulalım"})
        done = subprocess.run(command, input=payload, text=True, capture_output=True, cwd=self.root, timeout=20)
        self.assertEqual(done.returncode, 0)
        self.assertIn("[B30]", done.stdout)
        self.assertIn("[C39]", done.stdout.split("Proposal:", 1)[1])
        self.assertNotIn("PRIVATE", done.stdout)
        broken = subprocess.run(command, input="{not json", text=True, capture_output=True, cwd=self.root,
                                timeout=20)
        self.assertEqual(broken.returncode, 2)
        self.assertEqual(broken.stdout, "")


class BothHandlers(unittest.TestCase):
    """The two interactive clients reach the same subject lookup through dxb_session."""

    def setUp(self):
        from dxb_continuity import Registry, identity
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        home = Path(temp.name)
        self.root = home / "example checkout"
        (self.root / "work").mkdir(parents=True)
        init_repo(self.root)
        holding_fixture(self.root)
        self.reg = Registry(self.root, home)
        self.owners = (identity("astra", str(uuid.uuid4())), identity("fable", str(uuid.uuid4())))
        runtime = home / "runtime"
        runtime.mkdir()
        started = patch("dxb_session.RUNTIME", runtime)
        started.start()
        self.addCleanup(started.stop)

    def event(self, owner, prompt):
        import dxb_session
        client, sid = owner.split("/")
        event = dict(session_id=sid, cwd=str(self.root), model="gpt-6.3-astra", prompt=prompt,
                     hook_event_name="UserPromptSubmit", turn_id=str(uuid.uuid4()))
        stream = io.StringIO()
        with (patch.object(sys, "argv", ["dxb_session.py", client]), patch.object(sys, "stdin") as stdin,
              patch.object(sys, "stdout", stream), patch.object(sys, "stderr", io.StringIO()),
              patch("dxb_session.Registry", return_value=self.reg),
              patch("dxb_session.apply_turn", return_value=True)):
            stdin.buffer.read.return_value = json.dumps(event).encode()
            dxb_session.main()
        if not stream.getvalue():
            return ""
        return json.loads(stream.getvalue())["hookSpecificOutput"]["additionalContext"]

    def test_claude_and_codex_receive_the_same_subject_pointers(self):
        for owner in self.owners:
            with self.subTest(client=owner.split("/")[0]):
                result = self.event(owner, "kendi hatalarından ders çıkarsın")
                self.assertIn("[C39]", result)
                self.assertNotIn("PRIVATE", result)
                self.assertNotIn("[C39]", self.event(owner, "Biraz dışarı çıkıyorum"))


class Latency(unittest.TestCase):
    setUp = SubjectLookup.setUp

    def test_a_normal_message_stays_fast_on_a_small_snapshot(self):
        project_references("warm", self.root)
        start = time.monotonic()
        for _ in range(5):
            project_references("Bugün web stüdyosunun teklif sayfası nasıl gidiyor?", self.root)
        self.assertLess((time.monotonic() - start) / 5, 0.25)


if __name__ == "__main__":
    unittest.main()

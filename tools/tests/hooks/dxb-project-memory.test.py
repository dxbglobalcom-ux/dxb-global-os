"""Use only synthetic Git objects to test the two clients' shared project pointers."""
import os
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "scripts/ops"))
from dxb_project_memory import project_references


MYCLAW = "work/Codex/2026-12-16 - MyClaw"
DESK = "work/Codex/2026-12-16 - İş masası ve usta değişimi/Özet.md"
MASTER = "work/Codex/2026-12-16 - Usta ve iş sürekliliği/Özet.md"
BOARD = "board/00-BOARD-OPEN-WORK.md"
WISHES = "ceo/00-CEO-WISHES.md"


class SharedProjectRecall(unittest.TestCase):
    def setUp(self):
        private = tempfile.TemporaryDirectory()
        self.addCleanup(private.cleanup)
        self.root = Path(private.name) / "project with spaces"
        self.root.mkdir()
        # A parent pre-commit hook may export Git variables pointing to the real checkout.
        env = patch.dict(os.environ, {"HOME": private.name, "PATH": os.environ["PATH"],
                                     "GIT_CONFIG_NOSYSTEM": "1"}, clear=True)
        env.start()
        self.addCleanup(env.stop)
        self.git("init", "--quiet")

    def git(self, *args):
        subprocess.run(["git", "-c", "user.name=Test", "-c", "user.email=t@example.invalid",
                        "-c", "core.hooksPath=/dev/null", *args], cwd=self.root, check=True)

    def write(self, name, data):
        f = self.root / name
        f.parent.mkdir(parents=True, exist_ok=True)
        f.write_text(data, encoding="utf-8")
        return f

    def commit(self):
        self.git("add", "--all")
        self.git("commit", "-qm", "Synthetic fixture")

    def hints(self, prompt):
        return project_references(prompt, self.root)

    def test_one_subject_finds_the_same_records_despite_spoken_variants(self):
        self.write(f"{MYCLAW}/Özet.md", "# H9 · Dijital ofis\n[Ortak](Rapor.md) [Hesap](Maliyet.md)")
        self.write(f"{MYCLAW}/Rapor.md", "SYNTHETIC_REPORT_BODY")
        self.write(f"{MYCLAW}/Maliyet.md", "SYNTHETIC_COST_BODY")
        self.commit()
        for name in ("MyClaw", "My Claw", "My Clav", "MyCloud", "My Cloud", "H9"):
            with self.subTest(name=name):
                result = self.hints(name)
                self.assertIn(f"{MYCLAW}/Özet.md", result)
        result = self.hints("MyClaw SYNTHETIC_PROMPT_BODY")
        self.assertIn(f"{MYCLAW}/Rapor.md", result)
        self.assertIn(f"{MYCLAW}/Maliyet.md", result)
        for text in ("SYNTHETIC_", "Dijital ofis", "[Ortak]"):
            self.assertNotIn(text, result)

    def test_named_project_precedes_incidental_text_hits(self):
        for i in range(10):
            self.write(f"work/jobs/20261214-abc-{i}/NOTES.md", "Saha denemeleri")
        for file in ("Özet.md", "Rapor.md", "Maliyet.md"):
            self.write(f"{MYCLAW}/{file}", "H9")
        self.commit()
        for topic in ("My clav", "H9"):
            result = self.hints(f"{topic} saha denemeleri nasıl gidiyor?")
            self.assertIn(f"{MYCLAW}/Maliyet.md", result)

    def test_turkish_titles_are_distinguishable(self):
        self.write(DESK, "# İş masası ve usta değişimi")
        self.write(MASTER, "# Usta ve iş sürekliliği")
        self.commit()
        for prompt, expected in (("İŞ MASASI", DESK), ("is masasi", DESK),
                                 ("İş sürekliliği", MASTER), ("is surekliligi", MASTER)):
            with self.subTest(prompt=prompt):
                self.assertIn(expected, self.hints(prompt))
        for prompt in ("", "Devam", "SYNTHETIC_UNRELATED"):
            self.assertEqual(self.hints(prompt), "")

    def test_only_the_current_commit_counts(self):
        name = "work/Codex/2026-12-16 - Geçici konu/Özet.md"
        old = self.write(name, "# Geçici konu")
        self.commit()
        self.assertIn(name, self.hints("Geçici konu"))
        old.unlink()
        summary = self.write(f"{MYCLAW}/Özet.md", "# H9 · Dijital ofis")
        self.commit()
        summary.write_text("# Unpublished", encoding="utf-8")
        self.write("work/Codex/2026-12-16 - Stagedonly/Özet.md", "# Stagedonly")
        self.git("add", "--all")
        self.write("work/Codex/2026-12-16 - Untrackedonly/Özet.md", "# Untrackedonly")
        self.assertIn(f"{MYCLAW}/Özet.md", self.hints("H9"))
        for prompt in ("Geçici konu", "Stagedonly", "Untrackedonly", "Unpublished"):
            self.assertEqual(self.hints(prompt), "")

    def test_omits_links_transcripts_and_archives_even_if_tracked(self):
        self.write("work/archives/Syntheticarchive.md", "# Syntheticarchive")
        self.write("work/Codex/2026-12-16 - Archivedonly/archive/Özet.md", "# Archivedonly")
        self.write("work/Codex/2026-12-16 - Transcriptonly/transcript.md", "# Transcriptonly")
        self.write("work/Codex/2026-11-29 - Outofscope/Özet.md", "# Outofscope")
        external = self.root.parent / "outside.md"
        external.write_text("# Sharedlink", encoding="utf-8")
        link = self.root / "work/Codex/2026-12-16 - Sharedlink/Özet.md"
        link.parent.mkdir(parents=True)
        link.symlink_to(external)
        self.commit()
        for prompt in ("Sharedlink", "Transcriptonly", "Syntheticarchive", "Archivedonly", "Outofscope"):
            with self.subTest(prompt=prompt):
                self.assertEqual(self.hints(prompt), "")

    def test_current_foundation_and_summary_terms(self):
        plan = "work/jobs/20261117-temel/PLAN.md"
        build = "work/jobs/20261117-temel/stage-1/BUILD.md"
        self.write(plan, "SYNTHETIC_PLAN")
        self.write(build, "SYNTHETIC_BUILD")
        self.write(MASTER, "Ortak çalışma yöntemi")
        self.write("work/Codex/2026-12-16 - Astra oturum kapasitesi/Özet.md", "Example")
        proof = "work/jobs/20261207-cihaz-ciftligi/CHECKS.md"
        self.write(proof, "Saha denemeleri")
        self.commit()
        for word in ("24. parça", "inşaat", "temel"):
            refs = self.hints(word)
            self.assertIn(plan, refs)
            self.assertIn(build, refs)
            self.assertNotIn("SYNTHETIC_", refs)
        self.assertIn(MASTER, self.hints("çalışma yöntemi"))
        for prompt in ("bu konuda", "Para ve iş nasıl gidiyor?", "Bu oturum neden yavaş?", "Temel olarak anlat"):
            self.assertFalse(self.hints(prompt), prompt)
        for prompt in ("cihaz çiftliği", "saha denemeleri"):
            self.assertIn(proof, self.hints(prompt))

    def test_current_board_and_wishes_return_paths_only(self):
        self.write(BOARD, "| B83 | 2026-11-01 | PRIVATE_ROW_TEXT board/rows/B83.md |\n"
                          "| B88 | 2026-11-02 | Missing board/rows/B88.md |")
        self.write("board/rows/B83.md", "PRIVATE_ROW_HISTORY")
        self.write(WISHES, "## 1. Müşteri hafızası\nPRIVATE_WISH_TEXT")
        self.commit()
        result = self.hints("B83")
        self.assertIn(BOARD, result)
        self.assertIn("board/rows/B83.md", result)
        self.assertNotIn("PRIVATE_", result)
        self.assertNotIn("board/rows/B88.md", self.hints("B88"))
        for prompt in ("müşteri hafızası", "CEO wishes", "CEO istekleri"):
            with self.subTest(prompt=prompt):
                wishes = self.hints(prompt)
                self.assertIn(WISHES, wishes)
                self.assertNotIn("PRIVATE_", wishes)


if __name__ == "__main__":
    unittest.main()

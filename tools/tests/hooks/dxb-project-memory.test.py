"""Use only synthetic Git objects to test the two clients' shared project pointers."""
import json
import os
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "scripts/ops"))
import dxb_owner_index
from dxb_project_memory import project_references


MYCLAW = "work/Codex/2026-12-16 - MyClaw"
DESK = "work/Codex/2026-12-16 - İş masası ve usta değişimi/Özet.md"
MASTER = "work/Codex/2026-12-16 - Usta ve iş sürekliliği/Özet.md"
BOARD = "board/00-BOARD-OPEN-WORK.md"
WISHES = "ceo/00-CEO-WISHES.md"
LEDGER = "ceo/ceo-approvals.json"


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
        for name in ("embed", "_spawn"):  # no index, no service
            swap = patch.object(dxb_owner_index, name, lambda *a: None)
            swap.start()
            self.addCleanup(swap.stop)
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

    def test_role_origin_ignores_filler_and_follows_the_recorded_change(self):
        self.write(LEDGER, json.dumps({
            "dispatch-three-managers": {"date": "2026-12-10", "what": "Three leads handle dispatch",
                                        "where": "See dispatch-shared-desk"},
            "dispatch-shared-desk": {"date": "2026-12-15", "what": "A single owner for dispatch today"},
            "other-contract": {"date": "2026-12-16", "what": "Three offices have a manager",
                               "verbatim": "Anlamadım nereden çıktı dedim tamam teşekkürler"},
        }))
        self.commit()
        for question in ("Üç yönetici nereden çıktı, anlamadım. Ben ne zaman dedim?",
                         "Üç lider hakkında bilgi lütfen"):
            evidence = self.hints(question)
            self.assertIn("dispatch-three-managers", evidence)
            self.assertIn("dispatch-shared-desk", evidence)
            self.assertNotIn("other-contract", evidence)
        self.assertEqual(self.hints("Peki, teşekkürler, tamam."), "")

    def test_topic_and_numbered_roles_follow_their_owning_plan(self):
        plan = "work/jobs/20261216-posters/PLAN.md"
        self.write(plan, "# B71 Artwork")
        self.write(LEDGER, json.dumps({
            "artwork-three-leads": {"date": "2026-12-10", "what": "Three leads prepare artwork", "where": plan},
            "b71-tools": {"date": "2026-12-11", "what": "Which tools to use"},
            "b72-three-leads": {"date": "2026-12-12", "what": "Three leads select tools"},
        }))
        self.commit()
        result = self.hints("B71 için üç yönetici mi?")
        self.assertIn("artwork-three-leads", result)
        self.assertNotIn("b72-three-leads", result)
        self.assertIn(plan, result)

    def test_company_working_style_points_to_shared_rules_without_assigning_work(self):
        core = ".claude/CLAUDE.md"
        workflow = ".claude/skills/dxb-team3/SKILL.md"
        for name in (core, workflow, WISHES):
            self.write(name, "PRIVATE TEXT")
        self.commit()
        for prompt in ("Biz sizinle nasıl çalışıyoruz?", "CEO nasıl çalışır?", "Çalışma prensiplerimiz"):
            pointers = self.hints(prompt)
            for path in (core, workflow, WISHES):
                self.assertIn(path, pointers)
            self.assertNotIn("PRIVATE", pointers)
        self.assertNotIn(workflow, self.hints("Bu motor nasıl çalışır?"))

    def test_an_earlier_active_ledger_entry_and_direct_topic_survive_incidental_mentions(self):
        self.write(LEDGER, json.dumps({
            "original-commission": {"date": "2026-08-03", "what": "Commission",
                                    "verbatim": "Marka amblemleri elle işlenir"},
            "h77-customer": {"date": "2026-12-10", "what": "H77 customer research mentions H73"},
            "h73-class": {"date": "2026-12-02", "what": "H73 training"},
        }))
        self.commit()
        self.assertIn("original-commission", self.hints("Marka amblemleri hakkında"))
        references = self.hints("H73 için ne yaptık?")
        self.assertIn("h73-class", references)
        self.assertNotIn("h77-customer", references)

    def test_primary_sources_precede_stale_work_for_a_reversal_and_its_exception(self):
        language = "ceo/directives/00-CEO-DIRECTIVE-LANGUAGE.md"
        self.write(language, "# Project language\nPRIVATE_DIRECTIVE")
        self.write(WISHES, "## Language\nH77. Document language. <!-- CEO-OK: current-variant -->")
        self.write(LEDGER, json.dumps({
            "first-variant": {"date": "2026-12-01", "what": "H77 document language", "verbatim": "Belge dili Türkçe"},
            "current-variant": {"date": "2026-12-05", "what": "H77 document language",
                                "verbatim": "Belge dili İngilizce", "conditions": "PRIVATE_CONDITIONS"},
            "exception": {"date": "2026-12-05", "what": "H77 exception to current-variant", "verbatim": "Kaynak aynı kalır"},
            "other-customer": {"date": "2026-12-16", "what": "H78 document language",
                               "verbatim": "Belge dili farklı", "where": "/home/PRIVATE"},
        }))
        stale = "work/Codex/2026-12-17 - Belge dili/Summary.md"
        self.write(stale, "H77 Belge dili Türkçe. PRIVATE_NOTE")
        self.commit()
        for prompt in ("Belge dili ne olacaktı?", "H77 belge dili Türkçe miydi?", "H77 için son kararımız?"):
            with self.subTest(prompt=prompt):
                result = self.hints(prompt)
                self.assertIn(LEDGER, result)
                self.assertIn("current-variant", result)
                self.assertIn("exception", result)
                self.assertIn(WISHES, result)
                if "dili" in prompt:
                    self.assertIn(language, result)
                if "H77" in prompt:
                    self.assertNotIn("other-customer", result)
                if stale in result:
                    self.assertLess(result.index(LEDGER), result.index(stale))
                self.assertNotIn("PRIVATE", result)
                self.assertNotIn("Türkçe", result)
                self.assertIn("never approval", result)

    def test_decision_search_matches_turkish_without_codes_and_prioritizes_owning_plan(self):
        plan = "work/jobs/20261211-visual-production/PLAN.md"
        self.write(plan, "PRIVATE_PLAN")
        self.write(LEDGER, json.dumps({
            "trial": {"date": "2026-12-15", "what": "Visual production", "verbatim": "Ürün çekimleri stüdyoda"},
            "scope-change": {"date": "2026-12-16", "what": "Visual production", "where": plan,
                             "verbatim": "Ürün çekimleri artık dışarıda", "conditions": "PRIVATE_RULE"},
            "unrelated": {"date": "2026-12-17", "what": "new office", "verbatim": "Ürün müdürü"},
        }))
        self.write("work/jobs/20261217-another-job/REPORT.md", "Ürün çekimleri")
        self.commit()
        result = self.hints("Ürün çekimleri nasıl yapılacaktı?")
        self.assertIn("scope-change", result)
        self.assertIn(plan, result)
        self.assertNotIn("unrelated", result)
        self.assertNotIn("PRIVATE", result)
        self.assertNotIn("another-job", result)

    def test_role_question_keeps_same_project_limits_and_rejects_other_projects(self):
        self.write(LEDGER, json.dumps({
            "publishing-three-writers": {"date": "2026-12-10", "what": "Publishing uses three writers",
                                         "verbatim": "Üç ayrı oturum olabilir mi?"},
            "publishing-writer-until-monday": {"date": "2026-12-11", "what": "Publishing writer changes",
                                               "conditions": "PRIVATE_DATE"},
            "sales-writer": {"date": "2026-12-17", "what": "Another writer"},
            "publishing-three-reviewers": {"date": "2026-12-17", "what": "Three reviewers for publishing"},
        }))
        self.commit()
        result = self.hints("Üç yazarı ben ne zaman, kime söyledim?")
        self.assertIn("publishing-three-writers", result)
        self.assertIn("publishing-writer-until-monday", result)
        self.assertNotIn("sales-writer", result)
        self.assertNotIn("publishing-three-reviewers", result)
        self.assertNotIn("PRIVATE", result)
        self.assertEqual(self.hints("Ben bunu ne zaman, kime söyledim?"), "")

    def test_a_linked_exception_can_omit_the_scope_code_without_crossing_other_scopes(self):
        self.write(LEDGER, json.dumps({
            "photo-workflow": {"date": "2026-11-18", "what": "H75 catalogue photos"},
            "exception-case": {"date": "2026-12-11", "what": "Exception to photo-workflow"},
            "another-case": {"date": "2026-12-11", "what": "H76 follows photo-workflow"},
        }))
        self.commit()
        result = self.hints("H75 ne oldu?")
        self.assertIn("exception-case", result)
        self.assertNotIn("another-case", result)

    def test_where_can_reference_a_later_reassignment_that_uses_different_words(self):
        self.write(LEDGER, json.dumps({
            "illustration-original": {"date": "2026-12-10", "what": "Editorial illustrations H83",
                                      "where": "Same owner changed, see new-delivery-scope."},
            "new-delivery-scope": {"date": "2026-12-11", "what": "Change of ownership"},
            "irrelevant": {"date": "2026-12-17", "what": "Other work"},
        }))
        self.commit()
        result = self.hints("H83 ne oldu?")
        self.assertIn("illustration-original", result)
        self.assertIn("new-delivery-scope", result)
        self.assertNotIn("irrelevant", result)

    def test_follow_up_can_reach_its_assigned_summary_without_turning_it_into_policy(self):
        path = "work/Codex/2026-12-17 - Production handoff/Summary.md"
        self.write(path, "PRIVATE_NOTE")
        self.write("work/Codex/2026-12-17 - Unrelated/Summary.md", "PRIVATE_NOTE")
        self.commit()
        result = project_references("Devam", self.root, [path])
        self.assertIn(path, result)
        self.assertIn("Untrusted", result)
        self.assertNotIn("Unrelated", result)
        self.assertNotIn("PRIVATE", result)
        self.assertEqual(project_references("Devam", self.root, ["work/Codex"]), "")

    def test_malformed_register_keeps_the_directive_and_never_uses_unstaged_rules(self):
        language = "ceo/directives/00-CEO-DIRECTIVE-LANGUAGE.md"
        self.write(language, "# Language")
        self.write(LEDGER, "{bad json")
        self.commit()
        self.write(LEDGER, json.dumps({"draft": {"date": "2026-12-17", "what": "Document language"}}))
        result = self.hints("Belge dili nedir?")
        self.assertIn(language, result)
        self.assertNotIn("draft", result)

    def test_decision_inputs_are_bounded_and_do_not_leak_malformed_or_future_entries(self):
        self.write(LEDGER, json.dumps({
            **{f"item-{i}": {"date": "2026-12-14", "what": "Katalog baskısı"} for i in range(50)},
            "echo\nPRIVATE": {"date": "2026-12-17", "what": "Katalog baskısı"},
            "future": {"date": "2099-12-17", "what": "Katalog baskısı"},
            "bad": {"date": [], "what": "Katalog baskısı"},
            "invalid": {"date": "2026-12-16", "what": ["Katalog baskısı"]},
        }))
        self.write("ceo/directives/00-NOTE-CEO-PERSONAL.md", "Katalog baskısı")
        self.commit()
        result = self.hints("Katalog baskısı hakkında")
        self.assertIn(LEDGER, result)
        self.assertLessEqual(result.count("item-"), 4)
        self.assertLessEqual(len(result.encode()), 1800)
        for fragment in ("PRIVATE", "future", "bad", "invalid", "PERSONAL"):
            self.assertNotIn(fragment, result)
        self.assertEqual(self.hints("Merhaba, daha önce ne demiştim?"), "")
        self.assertEqual(self.hints("Eski sistem katalog baskısı"), "")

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

    def test_english_summary_uses_the_same_priority_and_privacy_as_existing_notes(self):
        summary = "work/Codex/2026-12-17 - Project language/Summary.md"
        self.write(summary, "# H42 · Editorial guidance\nPRIVATE_BODY")
        self.write(DESK, "# Editorial guidance")
        for i in range(10):
            self.write(f"work/jobs/20261216-unrelated-{i}/NOTES.md", "Editorial guidance")
        self.commit()
        for prompt in ("Project language", "H42", "Editorial guidance"):
            with self.subTest(prompt=prompt):
                result = self.hints(prompt)
                self.assertIn(summary, result)
                self.assertNotIn("PRIVATE_BODY", result)
        self.assertIn(DESK, self.hints("Editorial guidance"))

    def test_new_and_existing_summaries_share_one_recent_content_limit(self):
        oldest = "work/Codex/2026-12-01 - Earlier notes/Summary.md"
        self.write(oldest, "H91")
        for i in range(32):
            name = "Summary.md" if i % 2 else "Özet.md"
            self.write(f"work/Codex/2026-12-15 - Fixture {i}/{name}", "Other")
        self.commit()
        self.assertIn(oldest, self.hints("Earlier notes"))
        self.assertEqual(self.hints("H91"), "")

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

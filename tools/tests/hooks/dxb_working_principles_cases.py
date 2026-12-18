"""Both clients must resolve a follow-up within the current owner's scope."""
import json
import subprocess
from unittest.mock import patch


class WorkingPrinciplesCases:
    def source_fixture(self, extra=None):
        plan = "work/jobs/20261207-catalogue/PLAN.md"
        other = "work/jobs/20261217-second/PLAN.md"
        ledger = {"catalogue-scope": {"date": "2026-12-11", "what": "Catalogue photographs H77", "where": plan},
                  "different-job": {"date": "2026-12-17", "what": "Different job H78", "where": other}}
        if extra:
            ledger.update(extra)
        core = "".join(f"<!-- CEO-OK: {k} -->" for k in ledger if k.startswith("general-"))
        for name, body in ((plan, "PRIVATE_PLAN"), (other, "PRIVATE_PLAN"), (".claude/CLAUDE.md", core),
                           ("ceo/ceo-approvals.json", json.dumps(ledger))):
            path = self.root / name
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_text(body)
        for args in (["add", "--all"], ["commit", "-qm", "Synthetic decisions"]):
            subprocess.run(["/usr/bin/git", "-c", "user.name=Test", "-c", "user.email=t@example.invalid",
                            "-c", "core.hooksPath=/dev/null", *args], cwd=self.root, check=True,
                           env={"HOME": str(self.root.parent), "GIT_CONFIG_NOSYSTEM": "1"})
        return plan, other

    @patch("dxb_session.apply_turn", return_value=True)
    def test_followups_use_only_the_unique_assignment_on_each_client(self, _change):
        plan, other = self.source_fixture()
        self.reg.update("claim", "first", self.a, paths=[plan], notes={"next": "PRIVATE_NEXT"})
        self.reg.update("claim", "second", self.b, paths=[other], notes={"next": "PRIVATE_OTHER"})
        for who, picked, absent, key in ((self.a, plan, other, "catalogue-scope"),
                                         (self.b, other, plan, "different-job")):
            for prompt in ("Peki bunun son kararı neydi?", "Kaldığımız yerden devam edelim.", "Devam"):
                result = self.event(who, "UserPromptSubmit", prompt=prompt)
                self.assertIn(picked, result)
                self.assertIn(key, result)
                self.assertNotIn(absent, result)
                self.assertNotIn("PRIVATE", result)
        result = self.event(self.a, "UserPromptSubmit", prompt="H78 için son karar?")
        self.assertIn("different-job", result)
        self.assertNotIn(plan, result)
        self.assertNotIn("catalogue-scope", result)
        self.assertNotIn(plan, self.event(self.c, "UserPromptSubmit", prompt="Devam"))
        self.reg.update("claim", "one-more", self.a, paths=["tools"])
        self.assertNotIn(plan, self.event(self.a, "UserPromptSubmit", prompt="Devam"))
        self.assertNotIn(other, self.event(self.b, "UserPromptSubmit", prompt="Alakasız konu"))

    @patch("dxb_session.apply_turn", return_value=True)
    def test_direct_sources_precede_local_topic_hits_for_both_clients(self, _change):
        self.source_fixture()
        with patch.object(self.reg, "related", return_value="UNTRUSTED_JOB_HINT"):
            for who in (self.a, self.b):
                result = self.event(who, "UserPromptSubmit", prompt="H77 ne oldu?")
                self.assertIn("catalogue-scope", result)
                self.assertLess(result.index("catalogue-scope"), result.index("UNTRUSTED_JOB_HINT"))

    @patch("dxb_session.apply_turn", return_value=True)
    def test_role_question_without_a_number_still_finds_linked_reassignments(self, _change):
        repeated = {f"general-lead-rule-{i}": {"date": "2026-10-12", "what": "The lead checks every result"}
                    for i in range(6)}
        self.source_fixture({
            **repeated,
            "design-two-leads": {"date": "2026-12-01", "what": "Two managers in design"},
            "design-lead-changed": {"date": "2026-12-05", "what": "An adjustment to design-two-leads",
                                    "where": "work/jobs/20261207-catalogue/PLAN.md"},
            "warehouse-lead": {"date": "2026-12-09", "what": "Warehouse manager H78"},
        })
        for who in (self.a, self.b):
            pointers = self.event(who, "UserPromptSubmit", prompt="Yöneticiler kim olacak?")
            self.assertIn("design-lead-changed", pointers)
            self.assertIn("design-two-leads", pointers)
            different = self.event(who, "UserPromptSubmit", prompt="H78 yöneticisi kim?")
            self.assertIn("warehouse-lead", different)
            self.assertNotIn("design-lead-changed", different)

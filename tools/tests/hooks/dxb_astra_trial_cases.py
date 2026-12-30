"""Codex-only trial thresholds and compatibility with earlier reminder state."""
import json
from unittest.mock import patch


class AstraTrialCases:
    def test_trial_boundaries_and_deadline_survive_meter_loss(self):
        self.run_job("claim", self.a, paths=["tools"])
        with patch("dxb_session.thread_usage") as meter:
            def at(tokens):
                meter.return_value = (tokens, 250000)
                return self.event(self.a, "PostToolUse")
            self.assertEqual("", at(237499))
            self.assertEqual("", self.event(self.a, "Stop", stop_hook_active=False))
            self.assertIn("acceptance by 98%", at(237500))
            self.assertEqual("", at(244999))
            self.assertIn("No further project work", at(245000))
            self.assertEqual("", at(249999))
            meter.return_value = None
            self.assertIn("Deadline reached", self.event(self.a, "Stop", stop_hook_active=False))

    @patch("dxb_session.apply_turn", return_value=True)
    def test_old_alerts_are_silent_even_with_legacy_markers(self, _change):
        self.run_job("claim", self.a, paths=["tools"])
        self.footer.with_suffix(".handover-50").write_text("50")
        for pct in (40, 45, 50, 51, 60, 90, 94.99):
            self.footer.write_text(json.dumps({"used_pct": pct}))
            with self.subTest(pct=pct):
                self.assertEqual("", self.event(self.a, "PostToolUse"))
                self.assertEqual("", self.event(self.a, "Stop", stop_hook_active=False))
                prompt = self.event(self.a, "UserPromptSubmit", prompt="Continue")
                self.assertNotIn("Handover pending", prompt)
                self.assertNotIn("Plan the handover", prompt)
                self.assertNotIn("threshold", prompt)

    def test_jump_past_both_thresholds_without_registration(self):
        self.footer.write_text('{"used_pct":99}')
        self.assertIn("Deadline reached", self.event(self.a, "PostToolUse"))
        self.assertEqual("", self.event(self.a, "PostToolUse"))
        self.assertEqual({}, self.reg.snapshot())

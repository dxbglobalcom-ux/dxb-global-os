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
            self.assertEqual("", at(199999))
            self.assertEqual("", self.event(self.a, "Stop", stop_hook_active=False))
            self.assertIn("acceptance by 90%", at(200000))
            self.assertEqual("", at(224999))
            self.assertIn("No further project work", at(225000))
            self.assertEqual("", at(249999))
            meter.return_value = None
            self.assertIn("Deadline reached", self.event(self.a, "Stop", stop_hook_active=False))

    @patch("dxb_session.apply_turn", return_value=True)
    def test_old_alerts_are_silent_even_with_legacy_markers(self, _change):
        self.run_job("claim", self.a, paths=["tools"])
        self.footer.with_suffix(".handover-50").write_text("50")
        for pct in (40, 45, 50, 51, 60, 79.99):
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

    @patch("dxb_session.apply_turn", return_value=True)
    def test_previous_trial_markers_follow_live_usage(self, _change):
        marker = self.footer.with_suffix(".handover-astra-trial")
        for old in (95, 98):
            for pct, expected in ((50, None), (80, 80), (90, 90), (old, 90)):
                with self.subTest(old=old, pct=pct):
                    marker.write_text(str(old))
                    self.footer.write_text(json.dumps({"used_pct": pct}))
                    msg = self.event(self.a, "PostToolUse")
                    if expected is None:
                        self.assertEqual("", msg)
                        self.assertFalse(marker.exists())
                    else:
                        self.assertIn(f"threshold {expected}%", msg)
                        self.assertEqual(str(expected), marker.read_text())
                    self.assertEqual("", self.event(self.a, "PostToolUse"))
            # Missing readings retain the last known deadline until a fresh reading.
            self.footer.unlink()
            marker.write_text(str(old))
            self.assertIn("Deadline reached", self.event(self.a, "UserPromptSubmit", prompt="Continue"))

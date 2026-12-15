"""Astra handover scenarios using the isolated job and hook fixtures."""
from concurrent.futures import ThreadPoolExecutor
import io
import json
import os
import sys
from unittest.mock import patch
import uuid

from dxb_session import main


class HandoverCases:
    @patch("dxb_session.apply_turn", return_value=True)
    def test_warm_ping_leaves_the_reminder_for_a_real_prompt(self, _change):
        self.footer.write_text('{"used_pct":50}')
        self.run_job("claim", self.a, paths=["tools"])
        turn = str(uuid.uuid4())
        warm = self.event(self.a, "UserPromptSubmit", prompt="  WARM_PING (1/5)", turn_id=turn)
        self.assertIn("Task effort low", warm)
        self.assertNotIn("Astra context", warm)
        self.assertEqual("", self.event(self.a, "Stop", turn_id=turn, stop_hook_active=False))
        self.assertIn("threshold 50%", self.event(self.a, "UserPromptSubmit", prompt="Continue"))
        self.assertEqual("", self.event(self.a, "PostToolUse"))

    @patch("dxb_session.apply_turn", return_value=True)
    def test_failed_recall_does_not_consume_a_reminder(self, _change):
        self.footer.write_text('{"used_pct":50}')
        with patch("dxb_session.suggestions", side_effect=OSError):
            self.assertEqual("", self.event(self.a, "UserPromptSubmit", prompt="Continue"))
        self.assertIn("threshold 50%", self.event(self.a, "PostToolUse"))
        self.footer.write_text('{"used_pct":50}')
        self.assertNotIn("Astra context", self.event(self.a, "UserPromptSubmit", prompt="Continue"))

    @patch("dxb_session.apply_turn", return_value=True)
    def test_only_flushed_reminders_count(self, _change):
        for event in ["UserPromptSubmit", "PostToolUse"]:
            level = 50
            self.footer.with_suffix(".handover-50").unlink(missing_ok=True)
            self.footer.write_text(json.dumps({"used_pct": level}))
            for operation in ("write", "flush"):
                with self.subTest(event=event, operation=operation):
                    stream = io.StringIO()
                    with patch.object(stream, operation, side_effect=BrokenPipeError) as fail:
                        self.event(self.a, event, output=stream, prompt="Continue")
                        fail.assert_called()
                    self.assertFalse(self.footer.with_suffix(f".handover-{level}").exists())
            self.assertIn(f"threshold {level}%", self.event(self.a, event, prompt="Continue"))
            self.assertNotIn("Astra context", self.event(self.a, event, prompt="Continue"))

    def test_concurrent_post_tool_events_send_one_reminder(self):
        self.footer.write_text('{"used_pct":50}')
        raw = json.dumps(dict(session_id=self.footer.stem, cwd=str(self.root),
                              model="gpt-6.3-astra", hook_event_name="PostToolUse")).encode()
        with (patch.object(sys, "argv", ["dxb_session.py", "astra"]),
              patch.object(sys, "stdin") as stdin, patch.object(sys, "stdout", io.StringIO()) as output,
              patch("dxb_session.Registry", return_value=self.reg), ThreadPoolExecutor(max_workers=8) as pool):
            stdin.buffer.read.return_value = raw
            list(pool.map(lambda _: main(), range(16)))
        self.assertIn("threshold 50%", json.loads(output.getvalue())["hookSpecificOutput"]["additionalContext"])

    def test_long_turn_rechecks_only_at_new_five_point_highs_for_active_owner(self):
        def tool(pct):
            self.footer.write_text(json.dumps({"used_pct": pct}))
            return self.event(self.a, "PostToolUse")
        self.assertIn("threshold 50%", tool(51))
        self.assertEqual("", tool(55))
        self.run_job("claim", self.a, paths=["tools"], notes={"done": "evidence"})
        self.assertIn("Urgent", tool(56))
        self.assertEqual("", tool(59))
        self.assertIn("No new phase", tool(60))
        self.assertEqual("", tool(61))
        self.assertIn("No new phase", tool(65))
        self.assertEqual("", tool(65))
        self.run_job("close", self.a, checked=True)
        self.assertEqual("", tool(91))

    def test_astra_context_is_local_and_warns_once_per_threshold(self):
        import time
        runtime = self.root / "runtime"
        runtime.mkdir()
        target = runtime / (self.a.split("/")[1]+".json")
        def event():
            return self.event(self.a, "PostToolUse", tool_name="Bash")
        with patch("dxb_session.RUNTIME", runtime):
            self.assertEqual(event(), "")
            for pct in [True, -1, 45, 49.99, 101, "50"]:
                target.write_text(json.dumps({"used_pct": pct}))
                self.assertEqual(event(), "")
            target.write_text('{"used_pct":50}')
            os.utime(target, (time.time()-50,)*2)
            self.assertEqual(event(), "")
            target.touch()
            self.assertEqual(self.event(self.c, "PostToolUse", tool_name="Bash"), "")
            self.assertIn("50%", event())
            self.assertEqual(event(), "")
            self.run_job("claim", self.a, paths=["tools"])
            target.write_text('{"used_pct":55}')
            self.assertEqual(self.event(self.a, "PostToolUse", agent_id="child"), "")
            self.assertIn("clean break", event())
            self.assertEqual(event(), "")
            self.assertEqual(self.event(self.a, "Stop"), "")

    @patch("dxb_session.apply_turn", return_value=True)
    def test_pending_handover_survives_footer_loss_until_job_changes_hands(self, _change):
        self.run_job("claim", self.a, paths=["tools"], notes={"next": "verify"})
        self.footer.with_suffix(".handover-45").touch()
        self.assertEqual("", self.event(self.a, "Stop", stop_hook_active=False))
        first = self.event(self.a, "UserPromptSubmit", prompt="Fix the service")
        self.assertNotIn("Handover pending", first)
        self.assertIn("dxb-team3", first)
        self.footer.write_text('{"used_pct":50}')
        self.assertIn("threshold 50%", self.event(self.a, "PostToolUse"))
        self.footer.unlink()
        self.assertEqual("", self.event(self.a, "PostToolUse"))
        self.assertIn("Handover pending", self.event(self.a, "UserPromptSubmit", prompt="Continue"))
        def stop(who):
            return self.event(who, "Stop", stop_hook_active=False)
        self.assertEqual("", stop(self.c))
        self.assertEqual("", stop(self.b))
        self.assertIn("clean break", stop(self.a))
        self.run_job("ready", self.c)
        offer = self.run_job("offer", self.a, to=self.c, checked=True)
        self.assertEqual("", stop(self.a))
        self.run_job("accept", self.c, previous=self.a, revision=offer["revision"], checked=True)
        self.assertEqual("", stop(self.a))
        self.assertEqual("", stop(self.c))
        self.assertNotIn("Handover pending", self.event(self.a, "UserPromptSubmit", prompt="Continue"))

    def test_stop_crossing_threshold_is_one_check_per_turn_and_never_grants_ownership(self):
        self.footer.write_text('{"used_pct":91}')
        self.assertEqual("", self.event(self.a, "Stop", stop_hook_active=False))
        self.run_job("claim", self.a, paths=["tools"], notes={"done": "test proof"})
        turn = str(uuid.uuid4())
        def stop(**opts):
            return self.event(self.a, "Stop", turn_id=turn, stop_hook_active=False, **opts)
        self.assertEqual("", stop(agent_id="child"))
        self.assertEqual("", stop(model="other"))
        self.assertEqual("", self.event(self.a, "Stop", stop_hook_active=True))
        self.assertIn("No new phase", stop())
        self.assertEqual("", stop())
        self.assertEqual("", self.event(self.a, "Stop", stop_hook_active=True))
        self.assertEqual(self.a, self.reg.snapshot()["job"]["owner"])
        self.footer.unlink()
        self.assertIn("No new phase", self.event(self.a, "Stop", stop_hook_active=False))
        self.run_job("close", self.a, checked=True)
        self.assertEqual("", self.event(self.a, "Stop", stop_hook_active=False))

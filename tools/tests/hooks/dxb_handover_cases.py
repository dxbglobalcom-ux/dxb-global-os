"""Astra handover scenarios using the isolated job and hook fixtures."""
from concurrent.futures import ThreadPoolExecutor
import io
import json
import os
import sqlite3
import subprocess
import sys
from unittest.mock import patch
import uuid

import dxb_session
from dxb_session import main


class HandoverCases:
    def test_direct_exception_precedes_defaults_even_on_repeated_and_stop_prompts(self):
        self.run_job("claim", self.a, paths=["work/example"])
        for pct in (40, 45, 50, 55, 60):
            self.footer.write_text(json.dumps({"used_pct": pct}))
            for event in ("PostToolUse", "UserPromptSubmit", "Stop"):
                if pct == 40 and event != "PostToolUse":
                    continue
                hint = self.event(self.a, event, prompt="Continue to 60% for this session.",
                                  stop_hook_active=False)
                with self.subTest(pct=pct, event=event):
                    scope, sep, default = hint.partition("Otherwise: ")
                    self.assertTrue(sep)
                    self.assertIn("direct instruction for this session takes precedence", scope)
                    self.assertIn("continue to that limit", scope)
                    self.assertIn("A relay grants no exception", scope)
                    if pct >= 50:
                        self.assertIn("Deadline reached", default)
    @patch("dxb_session.apply_turn", return_value=True)
    def test_project_pointers_reach_both_seats(self, _change):
        with patch("dxb_session.project_references", return_value="work/Codex/report") as lookup:
            for who in (self.a, self.b):
                result = self.event(who, "UserPromptSubmit", prompt="My clav")
                lookup.assert_called_with("My clav", self.root)
                self.assertIn("work/Codex/report", result)
                self.assertNotIn("dxb-team3", result)

    def test_fable_project_recall_survives_registry_loss(self):
        with patch("dxb_session.project_references", return_value="work/Codex/report"), \
                patch("dxb_session.fable_prompt", side_effect=sqlite3.Error):
            result = self.event(self.b, "UserPromptSubmit", prompt="My clav")
            self.assertIn("work/Codex/report", result)
            self.assertIn("unavailable", result)

    def test_live_footer_uses_percentage_when_thread_meter_is_missing(self):
        for pct, expected in ((44.99, 40), (45, 45), (49.99, None), (50, 50), (1, None)):
            self.footer.write_text(json.dumps({"used_pct": pct, "tokens": 500000}))
            msg = self.event(self.a, "PostToolUse")
            if expected is None:
                self.assertEqual("", msg)
            else:
                self.assertIn(f"threshold {expected}%", msg)
        self.assertFalse(self.footer.with_suffix(".handover-50").exists())

    def test_first_whole_token_at_45_percent_for_each_usable_window(self):
        for window, first in ((828400, 372780), (258400, 116280), (1000001, 450001)):
            with self.subTest(window=window), patch("dxb_session.thread_usage") as meter:
                meter.return_value = (first - 1, window)
                self.assertIn("Plan the handover", self.event(self.a, "PostToolUse"))
                self.assertEqual("", self.event(self.a, "PostToolUse"))
                meter.return_value = (first, window)
                hint = self.event(self.a, "PostToolUse")
                for phrase in ("threshold 45%", "No new phase", "clean break", "claim the job", "Handover pending"):
                    self.assertIn(phrase, hint)
                meter.return_value = (first + 1, window)
                self.assertEqual("", self.event(self.a, "PostToolUse"))

    @patch("dxb_session.apply_turn", return_value=True)
    def test_quiet_conversation(self, _change):
        for who in (self.a, self.b):
            msg = self.event(who, "UserPromptSubmit", prompt="Neden böyle?")
            self.assertNotIn("dxb-team3", msg)
            self.assertNotIn("dxb-verify", msg)
        self.assertEqual(self.reg.snapshot(), {})

    @patch("dxb_session.apply_turn", return_value=True)
    def test_exact_thread_meter_without_terminal(self, _change):
        sid = self.footer.stem
        base = self.root / "sessions"
        path = base / "2026/12/16" / f"rollout-example-{sid}.jsonl"
        path.parent.mkdir(parents=True)
        def record(n, window=828400):
            meta = {"type": "session_meta", "payload": {"id": sid, "cwd": str(self.root / "work")}}
            info = {"model_context_window": window, "last_token_usage": {"total_tokens": n},
                    "total_token_usage": {"total_tokens": 2000000}}
            event = {"type": "event_msg", "payload": {"type": "token_count", "info": info}}
            path.write_text(json.dumps(meta) + "\n" + json.dumps(event) + "\n")
        self.run_job("claim", self.a, paths=["tools"])
        with patch("dxb_context_usage.SESSIONS", base), patch("dxb_context_usage.ROOT", self.root):
            record(372779)
            self.footer.write_text('{"used_pct":54,"tokens":372779}')
            self.assertIn("Plan the handover", self.event(self.a, "PostToolUse"))
            self.footer.unlink()
            record(372780)
            with path.open("ab") as out:
                out.write(b'{"type":"response_item","text":"' + b"x" * 2100000 + b'"}\n')
            self.assertEqual("", self.event(self.c, "PostToolUse"))
            self.assertIn("threshold 45%", self.event(self.a, "PostToolUse"))
            self.assertEqual("", self.event(self.a, "PostToolUse"))
            self.assertIn("No new phase", self.event(self.a, "Stop", stop_hook_active=False))
            record(414199)
            self.assertEqual("", self.event(self.a, "PostToolUse"))
            record(414200)
            self.assertIn("threshold 50%", self.event(self.a, "PostToolUse"))
            record(12000)
            self.assertEqual("", self.event(self.a, "Stop", stop_hook_active=False))
            record(372781)
            self.assertIn("threshold 45%", self.event(self.a, "PostToolUse"))
            record(150000, 258400)
            self.assertIn("clean break", self.event(self.a, "PostToolUse"))

    @patch("dxb_session.apply_turn", return_value=True)
    def test_warm_ping_leaves_the_reminder_for_a_real_prompt(self, _change):
        self.footer.write_text('{"used_pct":45}')
        self.run_job("claim", self.a, paths=["tools"])
        turn = str(uuid.uuid4())
        warm = self.event(self.a, "UserPromptSubmit", prompt="  WARM_PING (1/5)", turn_id=turn)
        self.assertIn("Task effort low", warm)
        self.assertNotIn("Astra context", warm)
        self.assertEqual("", self.event(self.a, "Stop", turn_id=turn, stop_hook_active=False))
        self.assertIn("threshold 45%", self.event(self.a, "UserPromptSubmit", prompt="Continue"))
        self.assertEqual("", self.event(self.a, "PostToolUse"))

    @patch("dxb_session.apply_turn", return_value=True)
    def test_failed_recall_does_not_consume_a_reminder(self, _change):
        self.footer.write_text('{"used_pct":45}')
        with patch("dxb_session.suggestions", side_effect=OSError):
            self.assertEqual("", self.event(self.a, "UserPromptSubmit", prompt="Continue"))
        self.assertIn("threshold 45%", self.event(self.a, "PostToolUse"))
        self.footer.write_text('{"used_pct":45}')
        self.assertNotIn("Astra context", self.event(self.a, "UserPromptSubmit", prompt="Continue"))

    @patch("dxb_session.apply_turn", return_value=True)
    def test_only_flushed_reminders_count(self, _change):
        for event in ["UserPromptSubmit", "PostToolUse"]:
            level = 45
            self.footer.with_suffix(".handover-50").unlink(missing_ok=True)
            self.footer.write_text(json.dumps({"used_pct": level}))
            for operation in ("write", "flush"):
                with self.subTest(event=event, operation=operation):
                    stream = io.StringIO()
                    with patch.object(stream, operation, side_effect=BrokenPipeError) as fail:
                        self.event(self.a, event, output=stream, prompt="Continue")
                        fail.assert_called()
                    self.assertFalse(self.footer.with_suffix(".handover-50").exists())
            self.assertIn(f"threshold {level}%", self.event(self.a, event, prompt="Continue"))
            self.assertNotIn("Astra context", self.event(self.a, event, prompt="Continue"))

    def test_concurrent_post_tool_events_send_one_reminder(self):
        self.footer.write_text('{"used_pct":45}')
        raw = json.dumps(dict(session_id=self.footer.stem, cwd=str(self.root),
                              model="gpt-6.3-astra", hook_event_name="PostToolUse")).encode()
        with (patch.object(sys, "argv", ["dxb_session.py", "astra"]),
              patch.object(sys, "stdin") as stdin, patch.object(sys, "stdout", io.StringIO()) as output,
              patch("dxb_session.Registry", return_value=self.reg), ThreadPoolExecutor(max_workers=8) as pool):
            stdin.buffer.read.return_value = raw
            list(pool.map(lambda _: main(), range(16)))
        self.assertIn("threshold 45%", json.loads(output.getvalue())["hookSpecificOutput"]["additionalContext"])

    def test_plan_is_not_a_stop_and_deadline_survives_meter_loss(self):
        self.run_job("claim", self.a, paths=["tools"])
        with patch("dxb_session.thread_usage") as meter:
            def at(tokens):
                meter.return_value = (tokens, 828400)
                return self.event(self.a, "PostToolUse")
            self.assertEqual("", at(331359))
            self.assertIn("Transfer early", at(331360))
            self.assertEqual("", self.event(self.a, "Stop", stop_hook_active=False))
            self.assertIn("acceptance by 50%", at(372780))
            self.assertEqual("", at(414199))
            self.assertIn("No further project work", at(414200))
            self.assertIn("Deadline reached", at(455620))
            meter.return_value = None
            self.assertIn("Deadline reached", self.event(self.a, "Stop", stop_hook_active=False))

    def test_long_turn_rechecks_each_new_five_point_band_even_without_a_registration(self):
        def tool(pct):
            self.footer.write_text(json.dumps({"used_pct": pct}))
            return self.event(self.a, "PostToolUse")
        self.assertIn("threshold 50%", tool(51))
        self.assertIn("No new phase", tool(55))
        self.run_job("claim", self.a, paths=["tools"], notes={"done": "evidence"})
        self.assertEqual("", tool(56))
        self.assertEqual("", tool(59))
        self.assertIn("No new phase", tool(60))
        self.assertEqual("", tool(61))
        self.assertIn("No new phase", tool(65))
        self.assertEqual("", tool(65))
        self.run_job("close", self.a, checked=True)
        self.assertIn("No new phase", tool(91))

    def test_astra_context_is_local_and_warns_once_per_threshold(self):
        import time
        runtime = self.root / "runtime"
        runtime.mkdir()
        target = runtime / (self.a.split("/")[1]+".json")
        def event():
            return self.event(self.a, "PostToolUse", tool_name="Bash")
        with patch("dxb_session.RUNTIME", runtime):
            self.assertEqual(event(), "")
            for pct in [True, -1, 0, 39.99, 101, "45"]:
                target.write_text(json.dumps({"used_pct": pct}))
                self.assertEqual(event(), "")
            target.write_text('{"used_pct":45}')
            os.utime(target, (time.time()-50,)*2)
            self.assertEqual(event(), "")
            target.touch()
            self.assertEqual(self.event(self.c, "PostToolUse", tool_name="Bash"), "")
            self.assertIn("threshold 45%", event())
            self.assertEqual(event(), "")
            self.run_job("claim", self.a, paths=["tools"])
            target.write_text('{"used_pct":55}')
            self.assertEqual(self.event(self.a, "PostToolUse", agent_id="child"), "")
            self.assertIn("clean break", event())
            self.assertEqual(event(), "")
            self.assertEqual(self.event(self.a, "Stop"), "")

    def test_scoped_route_command(self):
        import dxb_continuity
        with patch("dxb_continuity.subprocess.run") as run:
            run.return_value.returncode = 0
            self.assertTrue(dxb_continuity.handover_route(self.a, self.c, self.root, "job"))
            command = run.call_args.args[0]
            self.assertEqual(command[0].name, "dxb-astra-handoff")
            self.assertEqual(command[1:], ["route", self.a[6:], self.c[6:], "job"])
            run.return_value.returncode = 1
            self.assertFalse(dxb_continuity.handover_route(self.a, self.c, self.root, "job"))
            run.side_effect = subprocess.TimeoutExpired("route", 6)
            self.assertFalse(dxb_continuity.handover_route(self.a, self.c, self.root, "job"))

    @patch("dxb_continuity.handover_route", return_value=True)
    @patch("dxb_session.active_goal", return_value=False)
    @patch("dxb_session.apply_turn", return_value=True)
    def test_pending_handover_survives_footer_loss_until_job_changes_hands(self, _change, _goal, _placement):
        self.run_job("claim", self.a, paths=["tools"], notes={"next": "verify"})
        self.footer.with_suffix(".handover-45").touch()
        self.assertEqual("", self.event(self.a, "Stop", stop_hook_active=False))
        first = self.event(self.a, "UserPromptSubmit", prompt="Fix the service")
        self.assertNotIn("Handover pending", first)
        self.assertNotIn("dxb-team3", first)
        self.assertNotIn("dxb-team3", self.event(self.a, "UserPromptSubmit", prompt="Neden böyle?"))
        self.footer.write_text('{"used_pct":45}')
        self.assertIn("threshold 45%", self.event(self.a, "PostToolUse"))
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
        frozen = self.event(self.a, "UserPromptSubmit", prompt="Continue")
        self.assertIn("frozen", frozen)
        self.assertIn("cancel", frozen)
        self.assertNotIn("claim the job", frozen)
        self.assertNotIn("register the job", frozen)
        self.run_job("accept", self.c, previous=self.a, revision=offer["revision"], checked=True)
        self.assertEqual("", stop(self.a))
        self.assertEqual("", stop(self.c))
        self.assertNotIn("frozen", self.event(self.a, "UserPromptSubmit", prompt="Continue"))

    @patch("dxb_session.active_goal", return_value=False)
    def test_stop_crossing_threshold_is_one_check_per_turn_and_never_grants_ownership(self, _goal):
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

    @patch("dxb_session.apply_turn", return_value=True)
    def test_unregistered_reminders_and_only_active_goals_continue(self, _change):
        for pct in (45, 50, 55, 60):
            self.footer.write_text(json.dumps({"used_pct": pct}))
            hint = self.event(self.a, "PostToolUse")
            self.assertIn("claim the job", hint)
            self.assertIn("clean break", hint)
            self.assertIn("No new phase", hint)
            self.footer.unlink()
            self.assertIn("Handover pending", self.event(self.a, "UserPromptSubmit", prompt="Continue"))
            with patch("dxb_session.active_goal", return_value=False) as probe:
                self.assertEqual("", self.event(self.a, "Stop", stop_hook_active=False))
                probe.assert_called_once_with(self.footer.stem)
            with patch("dxb_session.active_goal", return_value=True):
                self.assertIn("clean break", self.event(self.a, "Stop", stop_hook_active=False))
            self.assertEqual({}, self.reg.snapshot())

    @patch("dxb_session.apply_turn", return_value=True)
    def test_compaction_rearms_thresholds_and_clears_stop(self, _change):
        self.run_job("claim", self.a, paths=["tools"])
        self.footer.write_text('{"used_pct":61}')
        self.assertIn("No new phase", self.event(self.a, "PostToolUse"))
        self.footer.write_text('{"used_pct":52}')
        self.assertIn("No new phase", self.event(self.a, "UserPromptSubmit", prompt="Continue"))
        self.footer.write_text('{"used_pct":24}')
        self.assertEqual("", self.event(self.a, "Stop", stop_hook_active=False))
        self.footer.unlink()
        self.assertNotIn("Handover pending", self.event(self.a, "UserPromptSubmit", prompt="Continue"))
        self.footer.write_text('{"used_pct":45}')
        self.assertIn("threshold 45%", self.event(self.a, "PostToolUse"))

    @patch("dxb_session.apply_turn", return_value=True)
    def test_registry_failures_keep_context_and_review(self, _change):
        self.run_job("claim", self.a, paths=["tools"])
        self.footer.write_text('{"used_pct":45}')
        self.event(self.a, "PostToolUse")
        with patch.object(self.reg, "snapshot", side_effect=sqlite3.Error):
            hint = self.event(self.a, "UserPromptSubmit", prompt="Continue")
            self.assertIn("unavailable", hint)
            self.assertIn("Handover pending", hint)
        with patch.object(self.reg, "observe", side_effect=sqlite3.Error):
            self.footer.write_text('{"used_pct":55}')
            self.assertIn("No new phase", self.event(self.a, "PostToolUse"))
            self.assertIn("clean break", self.event(self.a, "Stop", stop_hook_active=False))

    def test_probe_accepts_only_live_goal_for_queried_thread(self):
        sid = self.footer.stem
        with patch("websockets.sync.client.unix_connect") as connect:
            ws = connect.return_value.__enter__.return_value
            for thread, status, expected in [(sid, "active", True), (sid, "paused", False),
                                              (sid, "blocked", False), (self.c.split("/")[1], "active", False)]:
                ws.recv.side_effect = [json.dumps({"id": 1, "result": {}}),
                                       json.dumps({"id": 2, "result": {"goal": {
                                           "threadId": thread, "status": status}}})]
                self.assertEqual(expected, dxb_session.active_goal(sid))
                req = json.loads(ws.send.call_args.args[0])
                self.assertEqual("thread/goal/get", req["method"])
                self.assertEqual({"threadId": sid}, req["params"])
            ws.recv.side_effect = TimeoutError
            self.assertFalse(dxb_session.active_goal(sid))

"""Standby scenarios sharing the isolated job and hook fixtures."""
from concurrent.futures import ThreadPoolExecutor
import json
from threading import Event
import subprocess
from unittest.mock import patch
import uuid

from dxb_continuity import Conflict
from dxb_session import handle
from dxb_standby import managed_recipient
from dxb_effort import choose


class StandbyCases:
    def arm(self):
        self.start()
        self.run_job("ready", self.a)
        with patch("dxb_continuity.managed_recipient", return_value=True):
            self.run_job("arm", self.b, to=self.a, checked=True)
        self.pid = str(uuid.uuid4())
        self.event(self.b, "UserPromptSubmit", prompt="continue", prompt_id=self.pid)
        return self.reg.snapshot()["job"]

    def test_limit_needs_checked_owner_and_managed_recipient(self):
        self.start()
        self.assertRaises(Conflict, self.run_job, "arm", self.b, to=self.a, checked=True)
        self.run_job("ready", self.a)
        self.assertRaises(Conflict, self.run_job, "arm", self.b, checked=True)
        self.assertRaises(Conflict, self.run_job, "arm", self.c, to=self.a, checked=True)
        self.assertRaises(Conflict, self.run_job, "arm", self.b, to=self.c, checked=True)
        self.assertRaises(Conflict, self.run_job, "arm", self.b, to=self.a)
        with patch("dxb_continuity.managed_recipient", return_value=False):
            self.assertRaises(Conflict, self.run_job, "arm", self.b, to=self.a, checked=True)
        self.assertNotIn("armed", self.reg.snapshot()["job"])

    @patch("dxb_standby.run")
    def test_one_notification_with_no_payload_or_transfer(self, send):
        armed = self.arm()
        send.return_value.returncode = 0
        data = dict(session_id=self.b.split("/")[1], cwd=str(self.root), hook_event_name="StopFailure",
                    error="rate_limit", prompt_id=self.pid, last_assistant_message="private", error_details="private")
        with ThreadPoolExecutor(max_workers=4) as pool:
            list(pool.map(lambda _: handle("fable", data, self.reg), range(6)))
        self.assertEqual(send.call_count, 1)
        command = send.call_args.args[0]
        self.assertIn("--resume", command)
        self.assertEqual(command[command.index("--thread")+1], self.a.split("/")[1])
        self.assertLessEqual(send.call_args.kwargs["timeout"], 5)
        row = self.reg.snapshot()["job"]
        self.assertEqual(row["revision"], armed["revision"]+1)
        self.assertEqual(row["rate_limit"], {"revision": row["revision"], "delivery": "queued"})
        self.assertEqual(row["activity"], "interrupted")
        self.assertEqual(row["owner"], self.b)
        self.assertNotIn("done", row)
        message = command[command.index("--message")+1]
        self.assertEqual("xhigh", choose(message))
        self.assertIn("job", message)
        self.assertIn(str(row["revision"]), message)
        self.assertNotIn("private", json.dumps(row)+message)
        self.assertNotIn("verify changed tests", message)
        self.assertRaises(Conflict, self.run_job, "recover", self.c, previous=self.b,
                          revision=row["revision"], checked=True)
        result = self.run_job("recover", self.a, previous=self.b, revision=row["revision"],
                              checked=True, lane="claude-limit")
        self.assertNotIn("armed", result)
        self.assertNotIn("rate_limit", result)

    @patch("dxb_standby.run")
    def test_limit_rejects_non_lead_and_ambiguous_events(self, send):
        armed = self.arm()
        for extra in (dict(agent_id="child"), dict(agent_type="worker"), dict(cwd="/tmp"),
                      dict(error="server_error"), dict(session_id=str(uuid.uuid4()))):
            self.event(self.b, "StopFailure", **{"error": "rate_limit", "prompt_id": self.pid, **extra})
        self.assertEqual(self.reg.snapshot()["job"], armed)
        self.assertRaises(Conflict, self.reg.update, "claim", "second", self.b, paths=["board"])
        self.event(self.b, "StopFailure", error="rate_limit", prompt_id=str(uuid.uuid4()))
        send.assert_not_called()
        self.assertEqual(self.reg.snapshot()["job"], armed)

    @patch("dxb_standby.run", side_effect=subprocess.TimeoutExpired("codex", 4))
    def test_uncertain_queue_never_replays_or_keeps_a_cancelled_target(self, send):
        self.arm()
        for _ in range(2):
            self.event(self.b, "StopFailure", error="rate_limit", prompt_id=self.pid)
        self.assertEqual(self.reg.snapshot()["job"]["rate_limit"]["delivery"], "unconfirmed")
        self.assertRaises(Conflict, self.run_job, "arm", self.b, to=self.a, checked=True)
        self.run_job("cancel", self.b)
        self.run_job("ready", self.c)
        self.event(self.b, "StopFailure", error="rate_limit", prompt_id=self.pid)
        self.assertEqual(send.call_count, 1)
        self.assertNotIn("rate_limit", self.reg.snapshot()["job"])

    def test_scope_and_phase_changes_disarm(self):
        self.arm()
        row = self.run_job("note", self.b, paths=["board"])
        self.assertNotIn("armed", row)
        self.assertIn("inactive", self.event(self.b, "UserPromptSubmit", prompt="continue"))
        with patch("dxb_continuity.managed_recipient", return_value=True):
            self.run_job("arm", self.b, to=self.a, checked=True)
        self.assertNotIn("armed", self.run_job("offer", self.b, checked=True))
        self.run_job("cancel", self.b)
        self.run_job("ready", self.a)
        with patch("dxb_continuity.managed_recipient", return_value=True):
            self.run_job("arm", self.b, to=self.a, checked=True)
        self.run_job("note", self.b, notes={"done": "fixture"})
        self.assertNotIn("armed", self.run_job("close", self.b, checked=True))

    def test_loss_of_both_lead_and_standby_requires_both_ids(self):
        row = self.arm()
        opts = dict(checked=True, previous=self.b, revision=row["revision"], lane="claude-limit")
        for lost in (None, self.c):
            self.assertRaises(Conflict, self.run_job, "recover", self.c, recipient=lost, **opts)
        recovered = self.run_job("recover", self.c, recipient=self.a, **opts)
        self.assertNotIn("armed", recovered)
        self.assertEqual(self.c, recovered["owner"])

    @patch("dxb_standby.run")
    def test_no_registry_created_for_unrelated_failure(self, send):
        self.pid = str(uuid.uuid4())
        self.event(self.b, "StopFailure", error="rate_limit", prompt_id=self.pid)
        self.assertFalse(self.reg.file.exists())
        send.assert_not_called()

    @patch("dxb_standby.run")
    def test_disarm_between_marker_and_queue(self, send):
        self.arm()
        interrupt = self.reg.interrupt
        def cancel(owner, *args):
            claim = interrupt(owner, *args)
            self.run_job("cancel", owner)
            return claim
        with patch.object(self.reg, "interrupt", side_effect=cancel):
            self.event(self.b, "StopFailure", error="rate_limit", prompt_id=self.pid)
        send.assert_not_called()
        self.assertNotIn("rate_limit", self.reg.snapshot()["job"])

    def test_exact_ready_recipient_and_double_loss(self):
        self.start()
        self.run_job("ready", self.a)
        self.assertRaises(Conflict, self.run_job, "ready", self.c)
        self.assertRaises(Conflict, self.run_job, "offer", self.b, to=self.c, checked=True)
        offer = self.run_job("offer", self.b, checked=True)
        self.assertEqual(self.a, offer["to"])
        opts = dict(previous=self.b, revision=offer["revision"], checked=True)
        self.assertRaises(Conflict, self.run_job, "recover", self.c, recipient=self.c, **opts)
        self.assertRaises(Conflict, self.run_job, "recover", self.c, recipient=self.a,
                          **{**opts, "revision": 1})
        record = self.run_job("recover", self.c, recipient=self.a, **opts)
        self.assertEqual(record["owner"], self.c)
        self.assertNotIn("ready", record)
        self.assertNotIn("to", record)
        self.assertRaises(Conflict, self.run_job, "accept", self.a, **opts)
        self.reg.check("job", self.c, ["@bench"])

    def test_managed_recipient_rejects_wrong_server_project_model_or_thread(self):
        sid = self.a.split("/")[1]
        trial = dict(id=sid, cwd=str(self.root), status={"type": "idle"}, model="gpt-6.3-astra",
                     canAcceptDirectInput=True)
        for override in ({}, dict(id=self.c.split("/")[1]), dict(cwd="/tmp"),
                         dict(model="gpt-6.2-sol"), dict(status={"type": "notLoaded"}),
                         dict(parentThreadId=sid), dict(canAcceptDirectInput=False)):
            with self.subTest(override=override), patch("websockets.sync.client.unix_connect") as connect:
                ws = connect.return_value.__enter__.return_value
                ws.recv.side_effect = [json.dumps({"id": 1, "result": {}}),
                                       json.dumps({"id": 2, "result": {"thread": {**trial, **override}}})]
                self.assertEqual(managed_recipient(self.a, self.root), not override)
                self.assertTrue(connect.call_args.args[0].endswith("/app-server-control/app-server-control.sock"))
        with patch("websockets.sync.client.unix_connect", side_effect=OSError):
            self.assertFalse(managed_recipient(self.a, self.root))

    def test_multiple_active_jobs_cannot_arm(self):
        self.start()
        self.reg.update("claim", "second", self.b, paths=["board"])
        self.run_job("ready", self.a)
        with patch("dxb_continuity.managed_recipient", return_value=True):
            self.assertRaises(Conflict, self.run_job, "arm", self.b, to=self.a, checked=True)

    def test_ready_only_binds_manual_recovery(self):
        self.start()
        row = self.run_job("ready", self.a)
        opts = dict(checked=True, previous=self.b, revision=row["revision"], lane="claude-limit")
        self.assertRaises(Conflict, self.run_job, "recover", self.c, **opts)
        self.assertEqual(self.a, self.run_job("recover", self.a, **opts)["owner"])

    def try_standby(self):
        return self.run_job("recover", self.a, previous=self.b, checked=True, lane="claude-limit",
                            revision=self.reg.snapshot()["job"]["revision"])

    @patch("dxb_standby.run")
    def test_current_interruption_is_required_and_fresh_turn_can_fail_again(self, send):
        self.arm()
        self.assertRaises(Conflict, self.try_standby)
        self.event(self.b, "StopFailure", error="rate_limit", prompt_id=self.pid)
        self.assertEqual(send.call_count, 1)
        second = str(uuid.uuid4())
        warning = self.event(self.b, "UserPromptSubmit", prompt="go", prompt_id=second)
        self.assertIn("interruption", warning)
        self.assertRaises(Conflict, self.try_standby)
        for old in (None, "bad", self.pid):
            self.event(self.b, "StopFailure", error="rate_limit", prompt_id=old)
        self.assertEqual(send.call_count, 1)
        self.event(self.b, "StopFailure", error="rate_limit", prompt_id=second)
        self.assertEqual(send.call_count, 2)
        self.try_standby()
        warning = self.event(self.b, "UserPromptSubmit", prompt="go", prompt_id=str(uuid.uuid4()))
        self.assertIn(self.a, warning)
        self.assertIn("job", warning)

    @patch("dxb_standby.run")
    def test_fable_tool_revokes_interruption_even_with_newest_revision(self, send):
        self.arm()
        self.event(self.b, "StopFailure", error="rate_limit", prompt_id=self.pid)
        self.event(self.b, "PostToolUse", prompt_id=self.pid, tool_name="Bash")
        self.assertRaises(Conflict, self.try_standby)
        self.event(self.b, "StopFailure", error="rate_limit", prompt_id=self.pid)
        self.assertEqual(send.call_count, 1)

    @patch("dxb_standby.run")
    def test_latest_tool_turn_invalidates_older_prompt(self, send):
        self.arm()
        newer = str(uuid.uuid4())
        self.event(self.b, "PostToolUse", tool_name="Bash", prompt_id=newer)
        self.event(self.b, "StopFailure", error="rate_limit", prompt_id=self.pid)
        send.assert_not_called()
        self.event(self.b, "StopFailure", error="rate_limit", prompt_id=newer)
        self.assertEqual(send.call_count, 1)

    @patch("dxb_standby.run")
    def test_oversized_prompt_still_invalidates_a_pending_recovery(self, send):
        self.arm()
        self.event(self.b, "StopFailure", error="rate_limit", prompt_id=self.pid)
        self.event(self.b, "UserPromptSubmit", prompt="a"*33000, prompt_id=str(uuid.uuid4()))
        self.assertRaises(Conflict, self.try_standby)

    @patch("dxb_standby.run")
    def test_changed_receiver_cannot_receive_an_older_failure(self, send):
        self.arm()
        self.run_job("cancel", self.b)
        self.run_job("ready", self.c)
        with patch("dxb_continuity.managed_recipient", return_value=True):
            self.run_job("arm", self.b, to=self.c, checked=True)
        self.event(self.b, "StopFailure", error="rate_limit", prompt_id=self.pid)
        send.assert_not_called()
        fresh = str(uuid.uuid4())
        self.event(self.b, "PostToolUse", tool_name="Bash", prompt_id=fresh)
        self.event(self.b, "StopFailure", error="rate_limit", prompt_id=fresh)
        self.assertEqual(send.call_count, 1)
        self.assertIn(self.c.split("/")[1], send.call_args.args[0])

    @patch("dxb_standby.run")
    def test_cancellation_cannot_commit_during_queue_acceptance(self, send):
        self.arm()
        entered, release = Event(), Event()
        def queue(*args, **kwargs):
            entered.set()
            self.assertTrue(release.wait(2))
            return subprocess.CompletedProcess(args, 0)
        send.side_effect = queue
        data = dict(session_id=self.b.split("/")[1], cwd=str(self.root), hook_event_name="StopFailure",
                    error="rate_limit", prompt_id=self.pid)
        with ThreadPoolExecutor(max_workers=2) as pool:
            wake = pool.submit(handle, "fable", data, self.reg)
            self.assertTrue(entered.wait(2))
            cancel = pool.submit(self.run_job, "cancel", self.b)
            try:
                self.assertRaises(TimeoutError, cancel.result, timeout=0.1)
            finally:
                release.set()
            wake.result()
            self.assertNotIn("armed", cancel.result())

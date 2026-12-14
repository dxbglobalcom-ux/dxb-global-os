"""Synthetic sessions and a private checkout. No real user project or server writes."""
from concurrent.futures import ThreadPoolExecutor
from contextlib import closing
import io
import json
import os
import sqlite3
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest
from unittest.mock import patch
import uuid

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "scripts/ops"))
from dxb_continuity import Conflict, Registry, identity
from dxb_session import main


class Jobs(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        home = Path(temp.name)
        self.root = home / "example checkout"
        (self.root / "work").mkdir(parents=True)
        self.state = self.root / "work/STATE.md"
        self.state.write_text("before")
        subprocess.run(["git", "init", "-q", str(self.root)], check=True)
        subprocess.run(["git", "-c", "user.name=Test", "-c", "user.email=t@example.invalid",
                        "-c", "core.hooksPath=/dev/null", "commit", "-q", "--allow-empty", "-m", "fixture"],
                       cwd=self.root, check=True)
        self.reg = Registry(self.root, home)
        self.a = identity("astra", str(uuid.uuid4()))
        self.b = identity("fable", str(uuid.uuid4()))
        self.c = identity("astra", str(uuid.uuid4()))
        self.runtime = home / "runtime"
        self.runtime.mkdir()
        self.footer = self.runtime / (self.a.split("/")[1] + ".json")
        runtime = patch("dxb_session.RUNTIME", self.runtime)
        runtime.start()
        self.addCleanup(runtime.stop)

    def run_job(self, action, owner, **opts):
        return self.reg.update(action, "job", owner, **opts)

    def start(self):
        return self.run_job("claim", self.b, paths=["work/STATE.md", "@bench"],
                            notes={"next": "verify changed tests"}, tags=["dictation", "turkish"])

    def event(self, owner, name, *, output=None, **more):
        client, sid = owner.split("/")
        event = dict(session_id=sid, cwd=str(self.root), model="gpt-6.3-astra",
                     hook_event_name=name, turn_id=str(uuid.uuid4()))
        stream = output or io.StringIO()
        with (patch.object(sys, "argv", ["dxb_session.py", client]),
              patch.object(sys, "stdin") as stdin, patch.object(sys, "stdout", stream),
              patch.object(sys, "stderr", io.StringIO()), patch("dxb_session.Registry", return_value=self.reg)):
            stdin.buffer.read.return_value = json.dumps({**event, **more}).encode()
            main()
        if not stream.getvalue():
            return ""
        result = json.loads(stream.getvalue())["hookSpecificOutput"]
        self.assertEqual(result["hookEventName"], name)
        return result["additionalContext"]

    @patch("dxb_session.apply_turn", return_value=True)
    def test_warm_ping_leaves_the_reminder_for_a_real_prompt(self, _change):
        self.footer.write_text('{"used_pct":45}')
        warm = self.event(self.a, "UserPromptSubmit", prompt="  WARM_PING (1/5)")
        self.assertIn("Task effort low", warm)
        self.assertNotIn("Astra context", warm)
        self.assertIn("threshold 45%", self.event(self.a, "UserPromptSubmit", prompt="Continue"))
        self.assertEqual("", self.event(self.a, "PostToolUse"))

    @patch("dxb_session.apply_turn", return_value=True)
    def test_failed_recall_does_not_consume_a_reminder(self, _change):
        self.footer.write_text('{"used_pct":50}')
        with patch("dxb_session.suggestions", side_effect=OSError):
            self.assertEqual("", self.event(self.a, "UserPromptSubmit", prompt="Continue"))
        self.assertIn("threshold 50%", self.event(self.a, "PostToolUse"))
        self.footer.write_text('{"used_pct":45}')
        self.assertNotIn("Astra context", self.event(self.a, "UserPromptSubmit", prompt="Continue"))

    @patch("dxb_session.apply_turn", return_value=True)
    def test_only_flushed_reminders_count(self, _change):
        for level, event in [(45, "UserPromptSubmit"), (50, "PostToolUse")]:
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

    def test_astra_context_is_local_and_warns_once_per_threshold(self):
        import time
        runtime = self.root / "runtime"
        runtime.mkdir()
        target = runtime / (self.a.split("/")[1]+".json")
        def event():
            return self.event(self.a, "PostToolUse", tool_name="Bash")
        with patch("dxb_session.RUNTIME", runtime):
            self.assertEqual(event(), "")
            for pct in [True, -1, 44, 101, "50"]:
                target.write_text(json.dumps({"used_pct": pct}))
                self.assertEqual(event(), "")
            target.write_text('{"used_pct":45}')
            os.utime(target, (time.time()-50,)*2)
            self.assertEqual(event(), "")
            target.touch()
            self.assertEqual(self.event(self.c, "PostToolUse", tool_name="Bash"), "")
            self.assertIn("45%", event())
            self.assertEqual(event(), "")
            target.write_text('{"used_pct":52}')
            self.assertEqual(self.event(self.a, "PostToolUse", agent_id="child"), "")
            self.assertIn("clean break", event())
            self.assertEqual(event(), "")
            self.assertEqual(self.event(self.a, "Stop"), "")

    def test_round_trip(self):
        self.assertEqual(self.reg.opening(), "")
        self.assertFalse(self.reg.base.exists())
        self.start()
        self.assertNotIn("verify", self.reg.opening())
        self.assertEqual(self.reg.file.stat().st_mode & 0o777, 0o600)
        self.run_job("note", self.b, notes={"done": "fixture 25/25", "unsure": "last check pending"})
        self.run_job("ready", self.a)
        offer = self.run_job("offer", self.b, to=self.a, checked=True)
        options = dict(previous=self.b, checked=True, revision=offer["revision"])
        self.assertRaises(Conflict, self.run_job, "note", self.b, notes={"done": "wrong"})
        self.assertRaises(Conflict, self.run_job, "accept", self.c, **options)
        self.assertRaises(Conflict, self.run_job, "recover", self.c, **options)
        self.reg.observe(self.b, "stop")
        record = self.run_job("accept", self.a, **options, lane="fable-limit")
        self.assertEqual(record["done"], "fixture 25/25")
        self.assertEqual(record["lane"], "fable-limit")
        self.assertRaises(Conflict, self.run_job, "accept", self.a, **options)
        self.assertRaises(Conflict, self.reg.check, "job", self.b, ["@bench"])
        self.reg.check("job", self.a, ["@bench"])
        self.run_job("ready", self.b)
        offer = self.run_job("offer", self.a, to=self.b, checked=True)
        back = self.run_job("accept", self.b, previous=self.a, revision=offer["revision"],
                            lane="regular", checked=True)
        self.assertEqual(back["owner"], self.b)
        self.assertEqual(back["lane"], "regular")
        self.run_job("close", self.b, checked=True)
        self.assertEqual(self.reg.opening(), "")
        self.assertIn("job", self.event(self.b, "UserPromptSubmit", prompt="Turkish dictation"))
        self.assertEqual("", self.event(self.b, "UserPromptSubmit", prompt="dictation"))
        self.reg.update("claim", "new", self.a, paths=["@bench"])

    def test_sudden_loss(self):
        first = self.start()
        self.event(self.b, "PostToolUse", tool_name="Bash", tool_input="do not store",
                   tool_response="do not store")
        self.event(self.b, "Stop", last_assistant_message="do not store")
        self.assertRaises(Conflict, self.run_job, "recover", self.a, previous=self.b,
                          checked=True, revision=first["revision"])
        last = self.reg.snapshot()["job"]
        self.assertNotIn("do not store", json.dumps(last))
        self.assertEqual(last["activity"], "stop")
        self.assertNotIn("done", last)
        self.assertRaises(Conflict, self.run_job, "recover", self.a, previous=self.b, revision=last["revision"])
        recovered = self.run_job("recover", self.a, previous=self.b, lane="claude-limit",
                                 checked=True, revision=last["revision"])
        self.assertTrue(recovered["recovered"])
        self.assertRaises(Conflict, self.run_job, "close", self.a, checked=True)
        self.assertRaises(Conflict, self.run_job, "note", self.b, notes={"done": "wrong"})

    def test_cancel_stale_offer(self):
        self.start()
        self.assertRaises(Conflict, self.run_job, "offer", self.b, to=self.a, checked=True)
        self.run_job("ready", self.a)
        offer = self.run_job("offer", self.b, to=self.a, checked=True)
        self.run_job("cancel", self.b)
        self.assertRaises(Conflict, self.run_job, "offer", self.b, to=self.a, checked=True)
        self.run_job("ready", self.a)
        self.run_job("offer", self.b, to=self.a, checked=True)
        self.assertRaises(Conflict, self.run_job, "accept", self.a, revision=offer["revision"],
                          previous=self.b, checked=True)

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

    def test_done_keeps_the_evidence_revision(self):
        self.start()
        record = self.run_job("note", self.b, notes={"done": "25/25"})
        self.run_job("ready", self.a)
        with patch.object(self.reg, "head", return_value="later"):
            offer = self.run_job("offer", self.b, to=self.a, checked=True)
        self.assertEqual(record["head"], offer["done_head"])
        self.assertEqual(offer["head"], "later")
        self.assertEqual(offer["done_by"], self.b)

    @patch("dxb_session.apply_turn", return_value=False)
    def test_shared_memory_on_both_clients(self, _change):
        self.start()
        self.reg.update("claim", "past", self.a, paths=["tools"], tags="memory handoff quota astra".split(),
                        notes={"done": "private"})
        self.reg.update("close", "past", self.a, checked=True)
        self.reg.update("claim", "recent", self.b, paths=["tools"],
                        tags="astra effort fable handoff memory shared".split())
        self.reg.update("claim", "customer", self.b, paths=["board"], tags=["memory", "client"])
        for prompt in ("Bir sistem kuruyorduk biz, ortak hafıza vesaire, operating sistemi için.",
                       "Ortak hafızamız ne oldu?", "Shared memory", "Paylaşılan hafıza işi ne oldu?",
                       "Fable’ın kotası bitti", "Fable’ın haftalık kotası bitti", "iş devri", "ortak bir hafıza"):
            for owner in (self.a, self.b):
                result = self.event(owner, "UserPromptSubmit", prompt=prompt)
                self.assertIn("past", result, prompt)
                self.assertEqual("recent" in result, "kotası" not in prompt)
                self.assertNotIn("customer", result)
                self.assertNotIn("private", result)
        self.assertIn(": job", self.reg.related("İş devri bitti, Türkçe dikte ne oldu?"))
        for prompt in ("hafıza", "memory", "ortak şirket", "RAM bellek", "Fable", "kota", "Claude limitations",
                       "B87 için ortak hafıza ne oldu?", "b87 shared memory", "V2 ortak hafıza"):
            self.assertEqual(self.reg.related(prompt), "", prompt)

    def test_offer_visible_before_two_active_jobs(self):
        for name in ("alpha", "beta", "zulu"):
            self.reg.update("claim", name, self.b, paths=[name], notes={"next": "private text"})
        self.reg.update("ready", "zulu", self.a)
        self.reg.update("offer", "zulu", self.b, checked=True)
        self.assertIn("zulu offered", self.reg.opening())
        self.assertNotIn("private text", self.reg.opening())

    def test_shared_memory_ignores_unrelated_handoffs(self):
        self.reg.update("claim", "files", self.a, paths=["files"], tags=["shared", "handoff"])
        self.assertEqual(self.reg.related("shared memory"), "")

    def test_indexed_topics_and_closed_jobs(self):
        self.start()
        self.run_job("note", self.b, notes={"done": "verified"})
        self.run_job("close", self.b, checked=True)
        self.assertFalse(self.reg.snapshot())
        self.assertEqual("verified", self.reg.snapshot(job="job")["job"]["done"])
        self.assertRaises(Conflict, self.start)
        self.assertIn("job", self.reg.related("TÜRKÇE DİKTE"))
        with closing(sqlite3.connect(self.reg.file)) as db, db:
            db.execute("INSERT INTO jobs VALUES ('archive', ?)", (json.dumps({"phase":"closed"}),))
        with patch("dxb_continuity.json.loads", side_effect=AssertionError("history read")):
            self.assertIn("job", self.reg.related("Türkçe dikte"))
            self.assertEqual(self.reg.opening(), "")

    @patch("dxb_session.apply_turn", return_value=True)
    def test_failed_first_write_does_not_break_effort(self, change):
        self.assertRaises(Conflict, self.run_job, "claim", self.a)
        self.assertEqual("", self.reg.opening())
        self.assertIn("high", self.event(self.a, "UserPromptSubmit", prompt="Kod yaz"))
        with patch.object(self.reg, "snapshot", side_effect=sqlite3.Error):
            output = self.event(self.a, "UserPromptSubmit", prompt="Selam")
            self.assertIn("unavailable", output)
            self.assertEqual(change.call_args.args[2], "low")

    def test_ambiguous_jobs_do_not_share_counts(self):
        self.start()
        self.reg.update("claim", "second", self.b, paths=["board"])
        before = self.reg.snapshot()
        self.reg.observe(self.b, "command", (7, 7))
        self.assertEqual(self.reg.snapshot(), before)

    def test_real_concurrent_claims(self):
        def claim(owner):
            try:
                self.run_job("claim", owner, paths=["@bench"])
                return True
            except Conflict:
                return False
        with ThreadPoolExecutor(max_workers=2) as pool:
            self.assertEqual(sorted(pool.map(claim, (self.a, self.b))), [False, True])
        self.assertEqual(len(self.reg.snapshot()), 1)

    def test_resources(self):
        self.start()
        for path in ("work", "work/STATE.md", "@bench", "/tmp/escape", "../escape", ".git/config"):
            with self.assertRaises((Conflict, ValueError)):
                self.reg.update("claim", "two", self.a, paths=[path])
        (self.root / "unsafe").symlink_to(self.root.parent)
        self.assertRaises(ValueError, self.reg.update, "claim", "two", self.a, paths=["unsafe/foo"])
        self.reg.update("claim", "two", self.a, paths=["work/independent"])
        self.assertRaises(Conflict, self.reg.check, "two", self.a, ["work/STATE.md"])
        self.reg.check("job", self.b, ["work/STATE.md"])
        self.state.write_text("some other work")
        self.assertRaises(Conflict, self.reg.check, "job", self.b, ["work/STATE.md"])
        self.run_job("rebase", self.b, checked=True)
        self.reg.check("job", self.b, ["work/STATE.md"])
        self.assertEqual(self.state.read_text(), "some other work")

    def test_bounded_notes(self):
        self.start()
        for value in ("bad\\nline".replace("\\n", "\n"), "token=example", "z"*361):
            self.assertRaises(Conflict, self.run_job, "note", self.b, notes={"done": value})
        self.assertNotIn("done", self.reg.snapshot()["job"])

    @patch("dxb_session.apply_turn", return_value=True)
    def test_prompt_routing(self, change):
        self.start()
        self.event(self.a, "UserPromptSubmit", prompt="hello", agent_id="nested")
        self.event(self.a, "UserPromptSubmit", prompt="hello", model="gpt-6.2-sol")
        self.event(self.a, "UserPromptSubmit", prompt="hello", cwd="/tmp")
        change.assert_not_called()
        rec = self.run_job("recover", self.a, lane="claude-limit", revision=1, previous=self.b, checked=True)
        output = self.event(self.a, "UserPromptSubmit", prompt="Turkish dictation")
        self.assertIn("xhigh", output)
        self.assertIn("job", output)
        self.assertNotIn("verify changed tests", output)
        self.assertEqual(change.call_args.args[2], "xhigh")
        self.assertEqual(self.reg.snapshot()["job"], rec)
        self.assertIn("low", self.event(self.a, "UserPromptSubmit", prompt="WARM_PING (1/5)"))
        change.return_value = False
        self.assertIn("No runtime change", self.event(self.a, "UserPromptSubmit", prompt="Continue"))

    def test_wrong_session_ignored(self):
        before = self.start()
        self.event(self.c, "PostToolUse", tool_name="exec_command")
        self.event(self.b, "PostToolUse", tool_name="Read")
        self.event(self.b, "Stop", agent_id="not-the-lead")
        self.assertEqual(self.reg.snapshot()["job"], before)

    def test_numeric_hint_survives_stop_and_does_not_promote_a_claim(self):
        self.start()
        self.event(self.b, "PostToolUse", tool_name="Bash", tool_input={"command": "pnpm vitest run private"},
                   tool_response={"stdout": "private\n Tests  1 failed | 25 passed (26)\n"})
        self.event(self.b, "PostToolUse", tool_name="Bash", tool_input={"command": "echo x"},
                   tool_response="Tests 99 passed (99)")
        self.event(self.b, "Stop")
        row = self.reg.snapshot()["job"]
        self.assertEqual(row["test_hint"]["passed"], 25)
        self.assertEqual(row["test_hint"]["total"], 26)
        self.assertNotIn("done", row)
        self.assertNotIn("private", json.dumps(row))


if __name__ == "__main__":
    unittest.main()

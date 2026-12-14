"""Synthetic sessions and a private checkout. No real user project or server writes."""
from concurrent.futures import ThreadPoolExecutor
import json
import os
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest
from unittest.mock import patch
import uuid

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "scripts/ops"))
from dxb_continuity import Conflict, Registry, identity
from dxb_session import handle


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

    def run_job(self, action, owner, **opts):
        return self.reg.update(action, "job", owner, **opts)

    def start(self):
        return self.run_job("claim", self.b, paths=["work/STATE.md", "@bench"],
                            notes={"next": "verify changed tests"}, tags=["dictation", "turkish"])

    def event(self, owner, name, **more):
        client, sid = owner.split("/")
        event = dict(session_id=sid, cwd=str(self.root), model="gpt-6.3-astra",
                     hook_event_name=name, turn_id=str(uuid.uuid4()))
        return handle(client, {**event, **more}, self.reg)

    def test_round_trip(self):
        self.assertEqual(self.reg.opening(), "")
        self.assertFalse(self.reg.base.exists())
        self.start()
        self.assertNotIn("verify", self.reg.opening())
        self.assertEqual(self.reg.file.stat().st_mode & 0o777, 0o600)
        self.run_job("note", self.b, notes={"done": "fixture 25/25", "unsure": "last check pending"})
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
        offer = self.run_job("offer", self.b, to=self.a, checked=True)
        self.run_job("cancel", self.b)
        self.run_job("offer", self.b, to=self.a, checked=True)
        self.assertRaises(Conflict, self.run_job, "accept", self.a, revision=offer["revision"],
                          previous=self.b, checked=True)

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

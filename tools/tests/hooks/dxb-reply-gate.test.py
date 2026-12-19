"""Test the installed reply gate by default. Pass --source to test this checkout.

The reply gate is the one Stop decision for the address rule and the stage-table rule (SOL A6, C, 2026-12-19).
Transcript shapes as in dxb-address-gate.test.py (Claude Code 2.1.351, this project's records).
"""
import json
import os
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest
import uuid

HOOK = os.path.expanduser("~/.claude/hooks/dxb-reply-gate.py")
if "--source" in sys.argv:
    sys.argv.remove("--source")
    HOOK = str(Path(__file__).resolve().parents[2] / "scripts/ops/dxb-reply-gate.py")
FORM = "| Aşama | Kim | Seviye | Ne yapıyor | Durum |"
GOOD_TABLE = FORM + "\n|---|---|---|---|---|\n| Kod | Opus | high | Yazıyor | Sürüyor |\n"
BAD_TABLE = FORM + "\n|---|---|---|---|---|\n| Kod | Ben | — | Yazıyor | Sürüyor |\n"
BOTH_WRONG = "Kod yazıldı.\n\n" + BAD_TABLE
ADDRESSED_BAD_TABLE = "Muhittin Bey, kod yazıldı.\n\n" + BAD_TABLE
BARE_GOOD_TABLE = "Düzeltilmiş tablo:\n\n" + GOOD_TABLE


def typed(text):
    return {"type": "user", "isSidechain": False, "uuid": str(uuid.uuid4()), "origin": {"kind": "human"},
            "promptSource": "typed", "message": {"role": "user", "content": text}}


def notification():
    return {"type": "user", "isSidechain": False, "uuid": str(uuid.uuid4()), "promptSource": "system",
            "origin": {"kind": "task-notification"}, "message": {"role": "user", "content": "<task-notification>x"}}


def reply(text):
    return {"type": "assistant", "isSidechain": False, "uuid": str(uuid.uuid4()),
            "message": {"role": "assistant", "stop_reason": "end_turn", "content": [{"type": "text", "text": text}]}}


def feedback():
    return {"type": "user", "isSidechain": False, "isMeta": True, "uuid": str(uuid.uuid4()),
            "message": {"role": "user", "content": [{"type": "text", "text": "Stop hook feedback:\n[x]: y"}]}}


def turn_end():
    return [{"type": "system", "subtype": "stop_hook_summary"}, {"type": "system", "subtype": "turn_duration"}]


class Session:
    """One session's transcript, grown the way Claude Code grows it: reply, feedback, reply..."""

    def __init__(self, test, start):
        self.dir = tempfile.mkdtemp(prefix="dxb-reply-gate-test-")
        test.addCleanup(lambda: subprocess.run(["rm", "-rf", self.dir]))
        self.id = str(uuid.uuid4())
        test.addCleanup(lambda: subprocess.run(["rm", "-rf", self.counter()]))
        self.lines = [start]
        self.out = []

    def counter(self):
        return os.path.join(tempfile.gettempdir(), f"dxb-reply-gate-{os.getuid()}-{self.id}")

    def stop(self, text, active=None):
        """The model ends its turn with `text`; returns the gate's request, or None when the reply goes through."""
        self.lines.append(reply(text))
        path = os.path.join(self.dir, f"{self.id}.jsonl")
        with open(path, "w") as f:
            for line in self.lines:
                f.write(json.dumps(line, ensure_ascii=False) + "\n")
        event = {"session_id": self.id, "transcript_path": path, "hook_event_name": "Stop",
                 "stop_hook_active": bool(self.out) if active is None else active, "last_assistant_message": text}
        done = subprocess.run(["python3", HOOK], input=json.dumps(event), capture_output=True, text=True, timeout=20)
        assert done.returncode == 0, done
        outs = [line for line in done.stdout.splitlines() if line.strip()]
        assert len(outs) <= 1, outs  # one decision per stop
        reason = json.loads(outs[0])["reason"] if outs else None
        self.out.append(reason)
        if reason:
            self.lines.append(feedback())
        return reason

    def new_turn(self, start):
        self.lines += turn_end() + [start]
        self.out = []


class ReplyGate(unittest.TestCase):
    def test_a6_both_rules_broken_give_one_joint_request(self):
        """SOL A6: two broken rules, three times in one turn: block/block, block/block, through/through."""
        s = Session(self, typed("durum?"))
        first = s.stop(BOTH_WRONG)
        self.assertIn("Muhittin Bey", first)
        self.assertIn(FORM, first)
        self.assertIn("does not name the model", first)
        self.assertNotIn("Send only the corrected table", first)  # the whole reply goes again, addressed
        self.assertIsNotNone(s.stop(BOTH_WRONG))
        self.assertIsNone(s.stop(BOTH_WRONG))

    def test_a6_a_table_correction_without_the_address_goes_back(self):
        """SOL A6: addressed with a bad table, then a corrected table without the address: through/through before."""
        s = Session(self, typed("durum?"))
        table_only = s.stop(ADDRESSED_BAD_TABLE)
        self.assertIn("Send only the corrected table", table_only)
        self.assertIn('opens with "Muhittin Bey,"', table_only)
        address_only = s.stop(BARE_GOOD_TABLE)
        self.assertIsNotNone(address_only)
        self.assertIn('opening with "Muhittin Bey,"', address_only)
        self.assertIsNone(s.stop(BARE_GOOD_TABLE), "the two rules share the turn's two returns")
        self.assertIsNone(s.stop("Muhittin Bey,\n\n" + GOOD_TABLE))

    def test_c_a_spent_limit_stays_spent_until_the_turn_ends(self):
        """SOL C: the table gate gave block, block, through, block, block, through within one turn."""
        s = Session(self, notification())  # the table rule holds in every turn, his or not
        got = [s.stop(BAD_TABLE, active=True) is not None for _ in range(6)]
        self.assertEqual(got, [True, True, False, False, False, False])
        s.new_turn(notification())
        self.assertIsNotNone(s.stop(BAD_TABLE, active=False), "a new turn starts a new count")

    def test_a_spent_limit_holds_for_both_rules(self):
        s = Session(self, typed("durum?"))
        self.assertIsNotNone(s.stop("Muhittin Bey,\n\n" + BAD_TABLE))
        self.assertIsNotNone(s.stop("Muhittin Bey,\n\n" + BAD_TABLE))
        self.assertIsNone(s.stop("Bitti."), "the address rule does not open a third return")

    def test_the_table_rule_in_a_turn_not_his_asks_for_no_address(self):
        s = Session(self, notification())
        reason = s.stop(BAD_TABLE)
        self.assertIn("Send only the corrected table", reason)
        self.assertNotIn("Muhittin Bey", reason)
        self.assertIsNone(Session(self, notification()).stop("Bitti."))

    def test_right_replies_pass(self):
        s = Session(self, typed("durum?"))
        self.assertIsNone(s.stop("Muhittin Bey,\n\n" + GOOD_TABLE))
        self.assertIsNone(s.stop("Muhittin Bey, bitti."))

    def test_a_counter_that_cannot_be_written_lets_the_reply_through(self):
        s = Session(self, typed("durum?"))
        os.makedirs(s.counter())  # a directory where the counter file goes: it can be neither read nor replaced
        self.assertIsNone(s.stop(BOTH_WRONG))

    def test_subagent_and_broken_input_pass(self):
        s = Session(self, typed("durum?"))
        path = os.path.join(s.dir, "t.jsonl")
        with open(path, "w") as f:
            f.write(json.dumps(typed("durum?")) + "\n")
        for event in ({"session_id": "x", "transcript_path": path, "agent_id": "a1", "last_assistant_message": BOTH_WRONG},
                      {"session_id": "x", "transcript_path": path, "hook_event_name": "SubagentStop",
                       "last_assistant_message": BOTH_WRONG}):
            done = subprocess.run(["python3", HOOK], input=json.dumps(event), capture_output=True, text=True, timeout=20)
            self.assertEqual((done.returncode, done.stdout), (0, ""))
        for given in ("not json", "[]", json.dumps({"last_assistant_message": 5})):
            done = subprocess.run(["python3", HOOK], input=given, capture_output=True, text=True, timeout=20)
            self.assertEqual((done.returncode, done.stdout), (0, ""))


if __name__ == "__main__":
    unittest.main()

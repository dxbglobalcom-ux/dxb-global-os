"""Test the installed address gate by default. Pass --source to test this checkout.

The transcript lines below copy the shapes Claude Code 2.1.351 writes (read from this project's own session
records, 2026-12-19): his typed or queued prompt is a `user` line with origin.kind "human"; a message he sends
mid-turn is a `queued_command` attachment with the same origin; notifications, peers and SDK prompts carry their
own origin or promptSource; skill bodies and stop-hook feedback are isMeta lines with neither.
"""
import json
import os
from pathlib import Path
import subprocess
import sys
import tempfile
import time
import unittest
import uuid

HOOK = os.path.expanduser("~/.claude/hooks/dxb-address-gate.py")
if "--source" in sys.argv:
    sys.argv.remove("--source")
    HOOK = str(Path(__file__).resolve().parents[2] / "scripts/ops/dxb-address-gate.py")


def typed(text, source="typed"):
    return {"type": "user", "isSidechain": False, "message": {"role": "user", "content": text},
            "uuid": str(uuid.uuid4()), "origin": {"kind": "human"}, "promptSource": source, "turnOrigin": "human"}


def notification(text="<task-notification>\n<task-id>b1</task-id>\n<status>completed</status>\n</task-notification>"):
    return {"type": "user", "isSidechain": False, "message": {"role": "user", "content": text}, "uuid": str(uuid.uuid4()),
            "origin": {"kind": "task-notification", "producer": "session-task"}, "promptSource": "system",
            "turnOrigin": "task_notification"}


def peer():
    return {"type": "user", "isSidechain": False, "isMeta": True, "uuid": str(uuid.uuid4()),
            "message": {"role": "user", "content": 'Another Claude session sent a message: <cross-session-message from="uds:/x.sock">hi'},
            "origin": {"kind": "peer", "from": "uds:/x.sock"}, "promptSource": "system", "turnOrigin": "peer"}


def sdk(text="You are a writing hand in the repository."):
    return {"type": "user", "isSidechain": False, "message": {"role": "user", "content": text}, "uuid": str(uuid.uuid4()),
            "promptSource": "sdk", "entrypoint": "sdk-cli"}


def delivery_notice():
    return {"type": "user", "isSidechain": False, "isMeta": True, "uuid": str(uuid.uuid4()), "promptSource": "system",
            "message": {"role": "user", "content": "[Cross-session delivery notice] Your message was held."}}


def meta(text):
    return {"type": "user", "isSidechain": False, "isMeta": True, "uuid": str(uuid.uuid4()),
            "message": {"role": "user", "content": [{"type": "text", "text": text}]}}


def local_command():
    return {"type": "user", "isSidechain": False, "uuid": str(uuid.uuid4()), "message": {"role": "user", "content":
            "<command-name>/model</command-name>\n<command-message>model</command-message>\n<command-args></command-args>"}}


def queued(text, kind="human"):
    origin = {"kind": kind} if kind == "human" else {"kind": kind, "producer": "session-task"}
    return {"type": "attachment", "isSidechain": False, "uuid": str(uuid.uuid4()),
            "attachment": {"type": "queued_command", "prompt": text, "commandMode": "prompt" if kind == "human" else kind,
                           "origin": origin}}


def tool_round(n=1):
    lines = []
    for i in range(n):
        tid = f"toolu_{uuid.uuid4().hex[:12]}"
        lines.append({"type": "assistant", "isSidechain": False, "uuid": str(uuid.uuid4()), "message": {
            "id": f"msg_{i}", "role": "assistant", "stop_reason": "tool_use",
            "content": [{"type": "tool_use", "id": tid, "name": "Bash", "input": {"command": "ls"}}]}})
        lines.append({"type": "user", "isSidechain": False, "uuid": str(uuid.uuid4()), "message": {
            "role": "user", "content": [{"type": "tool_result", "tool_use_id": tid, "content": "x" * 200}]}})
    return lines


def reply(text):
    return {"type": "assistant", "isSidechain": False, "uuid": str(uuid.uuid4()), "message": {
        "id": "msg_end", "role": "assistant", "stop_reason": "end_turn", "content": [{"type": "text", "text": text}]}}


OLD = [typed("eski soru"), reply("Muhittin Bey, eski cevap.")]
ADDRESSED = "Muhittin Bey, iş bitti; testlerin hepsi geçti."
BARE = "İş bitti; testlerin hepsi geçti."


class Gate:
    def __init__(self, test):
        self.dir = tempfile.mkdtemp(prefix="dxb-address-gate-test-")
        test.addCleanup(lambda: subprocess.run(["rm", "-rf", self.dir]))
        self.session = str(uuid.uuid4())

    def run(self, lines, text, active=False, **extra):
        path = os.path.join(self.dir, f"{self.session}.jsonl")
        with open(path, "w") as f:
            for line in lines:
                f.write(json.dumps(line, ensure_ascii=False) + "\n")
        event = {"session_id": self.session, "transcript_path": path, "hook_event_name": "Stop",
                 "stop_hook_active": active, "last_assistant_message": text}
        event.update(extra)
        done = subprocess.run(["python3", HOOK], input=json.dumps(event), capture_output=True, text=True, timeout=20)
        self.assertEqual(done.returncode, 0)
        return json.loads(done.stdout)["reason"] if done.stdout.strip() else None

    def assertEqual(self, a, b):
        assert a == b, (a, b)


class AddressGate(unittest.TestCase):
    def gate(self):
        return Gate(self)

    def test_reply_to_his_typed_message_without_address_goes_back(self):
        reason = self.gate().run(OLD + [typed("son durum ne?")] + tool_round(3), BARE)
        self.assertIsNotNone(reason)
        self.assertIn("Muhittin Bey", reason)
        self.assertIn("CEO Bey", reason)
        self.assertNotIn("\n", reason)

    def test_addressed_replies_pass(self):
        g = self.gate()
        for text in (ADDRESSED, "CEO Bey, bitti.", "**Muhittin Bey**, bitti.", "**high: plan.** Muhittin Bey, plan şu.",
                     "**xhigh: tasarım.**\n\nCEO Bey, karar sizde.", "Muhittin bey, bitti.",
                     "Holdingin temelinde sıra hafıza kapısında, Muhittin Bey: kod yazıldı."):
            with self.subTest(text=text):
                self.assertIsNone(g.run([typed("durum?")], text))

    def test_address_must_be_in_the_opening(self):
        late = "x" * 320 + " Muhittin Bey"
        self.assertIsNotNone(self.gate().run([typed("durum?")], late))
        prefixed_late = "**high: plan.** " + "y" * 290 + " Muhittin Bey"
        self.assertIsNotNone(self.gate().run([typed("durum?")], prefixed_late))

    def test_bare_name_or_other_titles_are_not_the_address(self):
        g = self.gate()
        for text in ("Muhittin, bitti.", "Bey, bitti.", "CEO'ya rapor: bitti.", "Sayın CEO, bitti."):
            with self.subTest(text=text):
                self.assertIsNotNone(g.run([typed("durum?")], text))

    def test_queued_message_of_his_counts(self):
        self.assertIsNotNone(self.gate().run(OLD + [typed("dur", source="queued")], BARE))

    def test_his_message_arriving_mid_turn_counts(self):
        lines = OLD + [notification()] + tool_round(1) + [queued("bunu da yap")] + tool_round(1)
        self.assertIsNotNone(self.gate().run(lines, BARE))

    def test_automatic_turns_pass(self):
        g = self.gate()
        cases = {
            "task notification": [notification()],
            "cross-session message": [peer()],
            "sdk prompt from the launching agent": [sdk()],
            "delivery notice": [delivery_notice()],
            "notification with a notification queued mid-turn": [notification()] + tool_round(1) + [queued("<task-notification>x</task-notification>", "task-notification")],
        }
        for name, turn in cases.items():
            with self.subTest(case=name):
                self.assertIsNone(g.run(OLD + [typed("önceki soru")] + [reply(ADDRESSED)] + turn + tool_round(2), BARE))

    def test_a_pasted_handover_note_is_not_his(self):
        g = self.gate()
        for note in ('Open the construction door first — `Skill("dxb-team3")` — before anything else: you carry this job on.',
                     'Önce Skill("dxb-team3") aç: bu işi lideri olarak sürdürüyorsun.',
                     [{"type": "text", "text": 'First, before anything: `Skill("dxb-team3")`. Then `Skill("dxb-warm-wait")`.'}]):
            with self.subTest(note=str(note)[:30]):
                self.assertIsNone(g.run([typed(note)] + tool_round(2), BARE))
        # he answers in that tab afterwards: his again
        self.assertIsNotNone(g.run([typed('Önce Skill("dxb-team3") aç'), reply(BARE), typed("durum ne?")], BARE))
        # a door named in words, or a slash command he typed, is still his
        self.assertIsNotNone(g.run([typed("dxb-team3 skill'ini aç, devam et")], BARE))

    def test_meta_lines_do_not_start_a_turn(self):
        his_skill = [typed("<command-message>dxb-team3</command-message>\n<command-name>/dxb-team3</command-name>"),
                     meta("Base directory for this skill: /x/dxb-team3\n# The team")]
        self.assertIsNotNone(self.gate().run(his_skill + tool_round(1), BARE))
        after_feedback = [typed("durum?")] + tool_round(1) + [reply(BARE), meta("Stop hook feedback: something")]
        self.assertIsNotNone(self.gate().run(after_feedback, BARE))
        after_notification = [typed("durum?"), reply(ADDRESSED), notification(), meta("Base directory for this skill: /x")]
        self.assertIsNone(self.gate().run(after_notification, BARE))

    def test_local_command_record_is_not_his_message(self):
        self.assertIsNone(self.gate().run([notification(), local_command(), reply(".")], BARE))

    def test_warm_wait_dot_and_empty_reply_pass(self):
        g = self.gate()
        for text in (".", " .\n", "", None):
            with self.subTest(text=text):
                self.assertIsNone(g.run([typed("durum?")], text))

    def test_subagent_and_sidechain_pass(self):
        g = self.gate()
        self.assertIsNone(g.run([typed("durum?")], BARE, agent_id="a1", agent_type="Explore"))
        self.assertIsNone(g.run([typed("durum?")], BARE, hook_event_name="SubagentStop"))
        side = typed("durum?")
        side["isSidechain"] = True
        self.assertIsNone(g.run([side], BARE))

    def test_another_hooks_continuation_is_not_returned(self):
        self.assertIsNone(self.gate().run([typed("durum?")], BARE, active=True))

    def test_sent_back_twice_then_let_through(self):
        g = self.gate()
        lines = [typed("durum?")] + tool_round(1)
        self.assertIsNotNone(g.run(lines, BARE))
        self.assertIsNotNone(g.run(lines + [meta("Stop hook feedback: x")], BARE, active=True))
        self.assertIsNone(g.run(lines + [meta("Stop hook feedback: x")] * 2, BARE, active=True))
        self.assertIsNotNone(g.run(lines + [reply(BARE), typed("yeni soru")], BARE), "a new turn starts a new count")

    def test_a_count_from_an_earlier_turn_is_not_carried(self):
        g, first = self.gate(), typed("bir")
        self.assertIsNotNone(g.run([first], BARE))  # count 1, then he interrupts: no further Stop in that turn
        # next turn: another hook continues it; the old count must not make this gate act as if it had returned it
        self.assertIsNone(g.run([first, reply(BARE), typed("iki")], BARE, active=True))

    def test_correct_reply_clears_the_count(self):
        g = self.gate()
        lines = [typed("durum?")]
        self.assertIsNotNone(g.run(lines, BARE))
        self.assertIsNone(g.run(lines, ADDRESSED, active=True))
        self.assertIsNotNone(g.run(lines + [reply(ADDRESSED), typed("başka?")], BARE))

    def test_broken_or_missing_input_lets_the_reply_through(self):
        for given in ("not json", json.dumps({"session_id": "x", "last_assistant_message": BARE}),
                      json.dumps({"session_id": "x", "transcript_path": "/nonexistent/x.jsonl", "last_assistant_message": BARE}),
                      json.dumps([1, 2])):
            with self.subTest(given=given[:40]):
                done = subprocess.run(["python3", HOOK], input=given, capture_output=True, text=True)
                self.assertEqual((done.returncode, done.stdout), (0, ""))

    def test_no_prompt_found_lets_the_reply_through(self):
        self.assertIsNone(self.gate().run(tool_round(2), BARE))
        self.assertIsNone(self.gate().run([], BARE))

    def test_garbage_and_overlong_lines_are_skipped(self):
        g = self.gate()
        path_lines = [typed("durum?")] + tool_round(1)
        self.assertIsNotNone(g.run(path_lines + [{"type": "user", "message": "x" * 100}], BARE))

    def test_large_transcript_is_read_from_the_tail_quickly(self):
        g = self.gate()
        big = [typed("eski")] + tool_round(3000) + [reply(ADDRESSED), typed("durum?")] + tool_round(5)
        start = time.monotonic()
        self.assertIsNotNone(g.run(big, BARE))
        self.assertLess(time.monotonic() - start, 2.0)


if __name__ == "__main__":
    unittest.main()

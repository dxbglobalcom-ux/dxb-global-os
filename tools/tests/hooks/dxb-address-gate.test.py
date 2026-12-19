"""Test the installed address gate by default. Pass --source to test this checkout.

The record builders and the gate runner live in dxb_address_cases.py; the blind audit's cases in
dxb-address-gate-audit.test.py.
"""
import json
import subprocess
import time
import unittest

from dxb_address_cases import (
    HOOK, OLD, ADDRESSED, BARE, Gate, delivery_notice, local_command, meta, notification, peer, queued, reply,
    sdk, tool_round, typed)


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
        """The measured shape (79 of 79 in the month): the session's first turn, opening with Skill(" ."""
        g = self.gate()
        for note in ('Open the construction door first — `Skill("dxb-team3")` — before anything else: you carry this job on.',
                     'Önce Skill("dxb-team3") aç: bu işi lideri olarak sürdürüyorsun.',
                     [{"type": "text", "text": 'First, before anything: `Skill("dxb-team3")`. Then `Skill("dxb-warm-wait")`.'}]):
            with self.subTest(note=str(note)[:30]):
                self.assertIsNone(g.run([typed(note, position=(1, 1))] + tool_round(2), BARE))
        # he answers in that tab afterwards: his again
        self.assertIsNotNone(g.run([typed('Önce Skill("dxb-team3") aç', position=(1, 1)), reply(BARE),
                                    typed("durum ne?", position=(2, 2))], BARE))
        # a door named in words, or a slash command he typed, is still his
        self.assertIsNotNone(g.run([typed("dxb-team3 skill'ini aç, devam et")], BARE))
        # his own first message of a session, without the door in tool-call form, is his
        self.assertIsNotNone(g.run([typed("Selam, ben Muhittin Bey. Son durum ne?", position=(1, 1))], BARE))

    def test_a_long_turn_of_his_is_read_in_time(self):
        g = self.gate()
        big = [typed("eski"), reply(ADDRESSED), typed("uzun iş")] + tool_round(20000)
        start = time.monotonic()
        self.assertIsNotNone(g.run(big, BARE))
        self.assertLess(time.monotonic() - start, 2.0)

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

    def test_another_hooks_continuation_is_judged_too(self):
        """Changed by SOL A5: a reply in a turn another stop hook continues is still the reply he reads."""
        self.assertIsNotNone(self.gate().run([typed("durum?")], BARE, active=True))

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
        # next turn, whatever the flag says: its own two returns, not the one left from the last turn
        lines = [first, reply(BARE), typed("iki")]
        self.assertIsNotNone(g.run(lines, BARE, active=True))
        self.assertIsNotNone(g.run(lines + [reply(BARE)], BARE, active=True))
        self.assertIsNone(g.run(lines + [reply(BARE), reply(BARE)], BARE, active=True))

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

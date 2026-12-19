"""The blind audit's cases (SOL A4, A5, B1) for the address gate. Tests the installed gate by default;
pass --source to test this checkout.
"""
import time
import unittest

from dxb_address_cases import (
    OLD, ADDRESSED, BARE, Gate, local_command, meta, notification, reply, slash_model, system, tool_round, turn_end,
    typed)


class AddressGateAudit(unittest.TestCase):
    def gate(self):
        return Gate(self)

    def test_audit_a4_skill_text_in_his_message_is_not_evidence(self):
        """SOL A4: `Skill("dxb-team3") ifadesi ne işe yarıyor?` typed by him went through unaddressed."""
        g = self.gate()
        for position in ((3, 5), (1, 4), None):
            with self.subTest(position=position):
                self.assertIsNotNone(g.run(OLD + [typed('Skill("dxb-team3") ifadesi ne işe yarıyor?', position=position)], BARE))

    def test_audit_a4_a_completed_turn_followed_by_other_records_is_not_sent_back(self):
        """SOL A4: his completed turn, then a /model record, a system record or a broken line: all three were sent back."""
        g = self.gate()
        done = [typed("durum?"), reply(ADDRESSED)]
        cases = {
            "/model record as the auditor wrote it": done + [local_command()],
            "/model as Claude Code writes it, after the turn's end": done + turn_end() + slash_model(),
            "a bare system record": done + [system()],
            "a system record of another kind": done + [system("local_command")],
            "the turn's end record": done + turn_end(),
            "a broken system line": done + ['{"type":"system","subtype":"stop_hook_sum'],
            "a broken line in the middle of the turn": [typed("durum?"), '{"type":"user","origin":{"kind":"hu'] + tool_round(1),
            "an interrupt marker": done + [{"type": "user", "isSidechain": False, "uuid": "u",
                                            "message": {"role": "user", "content": "[Request interrupted by user]"}}],
        }
        for name, lines in cases.items():
            with self.subTest(case=name):
                self.assertIsNone(g.run(lines, BARE))

    def test_audit_a4_a_4mib_subagent_record_is_not_his_message(self):
        """SOL A4: a 4 MiB subagent record, whose last bytes carry a human origin, was taken as his prompt."""
        g = self.gate()
        sidechain = '{"type":"user","isSidechain":true,"agentId":"a1","message":{"role":"user","content":"' + "x" * (4 << 20) + \
            '"},"origin":{"kind":"human"},"promptSource":"typed","uuid":"s1"}'
        progress = '{"type":"progress","data":{"message":{"type":"user","message":{"content":"' + "y" * (4 << 20) + \
            '"},"origin":{"kind":"human"},"promptSource":"typed"}},"uuid":"p1"}'
        for name, big in (("sidechain user line", sidechain), ("progress record", progress)):
            with self.subTest(record=name):
                self.assertIsNone(g.run(OLD + [notification()] + tool_round(1) + [big], BARE))
                self.assertIsNone(g.run([big], BARE))
        # his own message as a large line (a pasted image) is still read whole and is his
        image = typed([{"type": "text", "text": "bak"}, {"type": "image", "source": {"type": "base64", "data": "z" * (4 << 20)}}])
        start = time.monotonic()
        self.assertIsNotNone(g.run([image] + tool_round(1), BARE))
        self.assertLess(time.monotonic() - start, 2.0)

    def test_audit_a5_two_returns_per_turn_whatever_the_flag_says(self):
        """SOL A5: flags false,true,true,true gave block,block,through,through; four false gave four blocks."""
        for flags in ((False, True, True, True), (False, False, False, False), (True, True, True, True)):
            with self.subTest(flags=flags):
                g = self.gate()
                lines = [typed("durum?")] + tool_round(1)
                got = []
                for flag in flags:
                    got.append(g.run(lines + [reply(BARE)], BARE, active=flag) is not None)
                    lines = lines + [reply(BARE), meta("Stop hook feedback:\n[x]: y")]
                self.assertEqual(got, [True, True, False, False])
                # a new turn starts a new count
                self.assertIsNotNone(g.run(lines + [reply(BARE), system("stop_hook_summary"), system("turn_duration"),
                                                    typed("yeni soru")], BARE))

    def test_audit_b1_the_opening_is_a_fixed_300_characters(self):
        """SOL B1: after a bold lead line the window grew to 307; `**Muhittin** Bey` was not seen."""
        g = self.gate()
        lead = "**Özet satırı burada.**\n"  # the old gate added the bold line's length to the window
        late = lead + "y" * (305 - len(lead)) + " Muhittin Bey, plan şu."
        self.assertEqual(late.index("Muhittin"), 306)
        self.assertIsNotNone(g.run([typed("durum?")], late))
        edge = "y" * 287 + " Muhittin Bey"  # ends exactly at 300
        self.assertEqual(len(edge), 300)
        self.assertIsNone(g.run([typed("durum?")], edge))
        for text in ("**Muhittin** Bey, iş tamam.", "*Muhittin* Bey, iş tamam.", "__CEO__ Bey, iş tamam.",
                     "**Muhittin Bey**, iş tamam.", "`Muhittin` Bey, iş tamam.", "~~CEO~~ Bey, iş tamam."):
            with self.subTest(text=text):
                self.assertIsNone(g.run([typed("durum?")], text))


if __name__ == "__main__":
    unittest.main()

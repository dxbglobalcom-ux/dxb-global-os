"""The stage-table gate (~/.claude/hooks/dxb-table-gate.py): run with python3, no arguments."""
import json
import os
import subprocess
import unittest
import uuid

HOOK = os.path.expanduser("~/.claude/hooks/dxb-table-gate.py")
RIGHT = """Muhittin Bey,

| Aşama | Kim | Seviye | Ne yapıyor | Durum |
|---|---|---|---|---|
| Kod | Astra | high | Kapıyı yazıyor | Sürüyor |
| Denetim | Fable, Opus ve Sol | high, max, xhigh | Açık arıyor | Sırada |
| Kabul | **Siz** | — | Bakıp karar verirsiniz | En son |
"""


def run(text, session=None, active=False):
    event = {"session_id": session or str(uuid.uuid4()), "stop_hook_active": active, "last_assistant_message": text}
    out = subprocess.run(["python3", HOOK], input=json.dumps(event), capture_output=True, text=True, check=True).stdout
    return json.loads(out)["reason"] if out.strip() else None


class TableGate(unittest.TestCase):
    def test_right_form_passes(self):
        self.assertIsNone(run(RIGHT))

    def test_no_table_and_other_tables_pass(self):
        self.assertIsNone(run("Muhittin Bey, bitti."))
        self.assertIsNone(run("| Videodaki kural | Bizde |\n|---|---|\n| Kanıt | Var |"))
        self.assertIsNone(run("```\n| Aşama | Durum |\n|---|---|\n| a | b |\n```"))

    def test_the_two_forms_that_slipped(self):
        three = run("| Aşama | Kim | Durum |\n|---|---|---|\n| Tasarım | Ben | Bitti |")
        self.assertIn('"Seviye" is missing', three)
        self.assertIn('"Ne yapıyor" is missing', three)
        self.assertIn('"Seviye" is missing', run(
            "| Aşama | Kim | Ne yapıyor | Durum |\n|---|---|---|---|\n| Ölçüm | İki Opus, yüksek | Deniyor | Sürüyor |"))

    def test_empty_level_and_unnamed_worker(self):
        self.assertIn("names no level", run(RIGHT.replace("| high |", "| — |")))
        self.assertIn("does not name the model", run(RIGHT.replace("| Astra |", "| Ben |")))

    def test_sent_back_twice_then_let_through(self):
        s, bad = str(uuid.uuid4()), RIGHT.replace("| Astra |", "| Ben |")
        self.assertIsNotNone(run(bad, s))
        self.assertIsNotNone(run(bad, s, True))
        self.assertIsNone(run(bad, s, True))

    def test_broken_input_lets_the_reply_through(self):
        done = subprocess.run(["python3", HOOK], input="not json", capture_output=True, text=True)
        self.assertEqual((done.returncode, done.stdout), (0, ""))


if __name__ == "__main__":
    unittest.main()

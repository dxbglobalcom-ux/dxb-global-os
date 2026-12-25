"""Test the installed stage-table gate by default. Pass --source to test this checkout."""
import json
import os
from pathlib import Path
import subprocess
import sys
import unittest
import uuid

HOOK = os.path.expanduser("~/.claude/hooks/dxb-table-gate.py")
if "--source" in sys.argv:
    sys.argv.remove("--source")
    HOOK = str(Path(__file__).resolve().parents[2] / "scripts/ops/dxb-table-gate.py")
RIGHT = """**High.** Muhittin Bey, kontrol listesi temiz çıktı.

**Şu an** Opus 5.6 (medium) gizli ekranda gerçek işleri deniyor:

1. Dosya işleri
2. Form

Bitince sonucu yazarım, sizden bir şey gerekmiyor.
"""
TABLE = """Muhittin Bey,

| Aşama | Kim | Seviye | Ne yapıyor | Durum |
|---|---|---|---|---|
| Kod | Astra | high | Kapıyı yazıyor | Sürüyor |
"""


def run(text, session=None, active=False):
    event = {"session_id": session or str(uuid.uuid4()), "stop_hook_active": active, "last_assistant_message": text}
    out = subprocess.run(["python3", HOOK], input=json.dumps(event), capture_output=True, text=True, check=True).stdout
    return json.loads(out)["reason"] if out.strip() else None


class TableGate(unittest.TestCase):
    def test_the_short_form_passes(self):
        self.assertIsNone(run(RIGHT))

    def test_a_table_of_stages_goes_back_and_the_short_form_is_asked(self):
        reason = run(TABLE)
        self.assertIn("Kısa Haber", reason)
        self.assertIn("without the table", reason)
        self.assertNotIn("|", reason)

    def test_any_table_of_stages_whatever_its_columns(self):
        for head in ("| Aşama | Durum |", "| **Aşama** | Kim | Durum |", "| Aşamalar | Kim |"):
            with self.subTest(head=head):
                self.assertIsNotNone(run(f"{head}\n|{'---|' * (head.count('|') - 1)}\n| Kod | Astra |"))

    def test_other_tables_and_code_pass(self):
        self.assertIsNone(run("| Videodaki kural | Bizde |\n|---|---|\n| Kanıt | Var |"))
        self.assertIsNone(run("```\n| Aşama | Durum |\n|---|---|\n| a | b |\n```"))

    def test_sent_back_twice_then_let_through(self):
        s, bad = str(uuid.uuid4()), TABLE
        self.assertIsNotNone(run(bad, s))
        self.assertIsNotNone(run(bad, s, True))
        self.assertIsNone(run(bad, s, True))

    def test_broken_input_lets_the_reply_through(self):
        done = subprocess.run(["python3", HOOK], input="not json", capture_output=True, text=True)
        self.assertEqual((done.returncode, done.stdout), (0, ""))


if __name__ == "__main__":
    unittest.main()

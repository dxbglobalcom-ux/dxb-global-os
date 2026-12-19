"""Run with ~/.venvs/xlsx/bin/python -B tools/tests/studio/watch-links-evidence.test.py."""
import json
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest

from openpyxl import Workbook, load_workbook


ROOT = Path(__file__).resolve().parents[3]
SCRIPTS = [ROOT / client / "skills/dxb-watch-links/xlsx.py" for client in (".claude", ".agents")]
READ = dict(id="1", baslik="Demo", ne_bu="A chart.", tur="araç", izlendi="Frames",
            okundu="evet", **{"not": "Two bars."})
UNREAD = dict(READ, id="2", baslik="Unavailable", ne_bu="Unknown", izlendi="No frames",
              okundu="hayır — inaccessible", **{"not": "No access."})
LEAD = dict(id="1", holding_puan=1, holding_neden="Fit", teknoloji_puan=2,
            teknoloji_katki="Automation", gelir_puan=0, gelir_katki="No sales",
            oturum_puan=3, oturum_neden="Current job", zaten_var="No", tahta="B1",
            oneri="Dene", plan="Test the chart.")
HEAD = ("No", "Tarih", "Başlık", "Ne bu", "Tür", "Holding (0-3)", "Holding için neden",
        "Teknoloji (0-3)", "Teknolojiye katkısı", "Gelir (0-3)", "Gelire katkısı",
        "Oturum (0-3)", "Oturum için neden", "Bizde zaten var mı", "Tahta satırı",
        "Öneri", "Not", "Uygulama planı", "Sizin notunuz", "Link(ler)", "Neye bakıldı", "Okundu mu")


class EvidenceTest(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.job = Path(tmp.name)
        self.out = self.job / "book.xlsx"
        (self.job / "rows").mkdir()
        (self.job / "notes").mkdir()
        for key in ("1", "2"):
            (self.job / "notes" / f"{key}.md").write_text("Source details", encoding="utf-8")
        (self.job / "items.tsv").write_text(
            "id\tdate\tlinks\tceo_note\n1\t12-01\thttps://example.invalid/a\tCheck\n"
            "2\t12-02\thttps://example.invalid/b\t\n", encoding="utf-8")
        wb = Workbook()
        wb.active["A1"] = "Already here"
        wb.save(self.out)
        self.original = self.out.read_bytes()

    def render(self, script, reader=READ, decisions=(LEAD,), append=True):
        for name, rows in (("rows/a.jsonl", [reader, UNREAD]), ("plan.jsonl", decisions)):
            (self.job / name).write_text("".join(json.dumps(r) + "\n" for r in rows), encoding="utf-8")
        if append:
            self.out.write_bytes(self.original)
        else:
            self.out.unlink(missing_ok=True)
        return subprocess.run([sys.executable, "-B", script, self.job, self.out] +
                              (["Batch"] if append else []), capture_output=True, text=True, timeout=15)

    def test_lead_scores_and_unread_item(self):
        for script in SCRIPTS:
            for append in (False, True):
                with self.subTest(script=script, append=append):
                    result = self.render(script, append=append)
                    self.assertEqual(result.returncode, 0, result.stderr)
                    wb = load_workbook(self.out)
                    self.addCleanup(wb.close)
                    if append:
                        self.assertEqual(wb.sheetnames, ["Sheet", "Batch"])
                        self.assertEqual(wb["Sheet"]["A1"].value, "Already here")
                    else:
                        self.assertEqual(wb.sheetnames, ["Özet", "Plan", "Öncelikli", "Tüm linkler"])
                        self.assertEqual(wb["Plan"]["D2"].value, LEAD["plan"])
                        self.assertEqual(wb["Öncelikli"].max_row, 2)
                    header, read, unread = (row[:22] for row in wb.worksheets[-1].values)
                    self.assertEqual(header, HEAD)
                    self.assertEqual(read, ("1", "12-01", "Demo", "A chart.", "araç", 1, "Fit", 2,
                                            "Automation", 0, "No sales", 3, "Current job", "No", "B1",
                                            "Dene", "Two bars.", "Test the chart.", "Check",
                                            "https://example.invalid/a", "Frames", "evet"))
                    self.assertEqual(unread[5:16], (None,) * 10 + ("OKUNMADI",))
                    self.assertIsNone(unread[17])
                    self.assertEqual(unread[-1], UNREAD["okundu"])

    def reject(self, case, **kwargs):
        for script in SCRIPTS:
            with self.subTest(script=script, case=case):
                result = self.render(script, **kwargs)
                self.assertNotEqual(result.returncode, 0, result.stdout)
                if kwargs.get("append", True):
                    self.assertEqual(self.out.read_bytes(), self.original)
                else:
                    self.assertFalse(self.out.exists())

    def test_tab_conflicts_preserve_the_original(self):
        for script in SCRIPTS:
            self.render(script)
            before = self.out.read_bytes()
            for tab in ("batch", "bad/title"):
                result = subprocess.run([sys.executable, "-B", script, self.job, self.out, tab],
                                        capture_output=True, timeout=15)
                self.assertNotEqual(result.returncode, 0)
                self.assertEqual(self.out.read_bytes(), before)

    def test_partial_and_plan_fields(self):
        for script in SCRIPTS:
            details = dict(nerede="Here", kim="Team", onay="Ask", risk="Cost", sira=1)
            result = self.render(script, dict(READ, okundu="kısmen — slides"), [dict(LEAD, **details)])
            self.assertEqual(result.returncode, 0, result.stderr)
            wb = load_workbook(self.out)
            self.addCleanup(wb.close)
            self.assertEqual(tuple(wb["Batch"].values)[1][22:], tuple(details.values()))
            self.assertEqual(wb["Batch"]["F2"].fill.fgColor.rgb[-6:], "FFD966")
        self.reject("bad recommendation", decisions=[dict(LEAD, oneri="Unknown")])
        self.reject("missing item", reader=dict(READ, id="3"))
        self.reject("coverage", reader=dict(READ, okundu="unknown"))
        self.reject("ordering", decisions=[dict(LEAD, sira="1")])
        self.reject("risk", decisions=[dict(LEAD, risk=False)])
        self.reject("reader duplicate", reader=UNREAD)
        self.reject("unknown", decisions=[LEAD, dict(LEAD, id="3")])
        (self.job / "notes/1.md").write_text("  ")
        self.reject("empty notes")
        (self.job / "notes/1.md").unlink()
        self.reject("missing notes")

    def test_reader_only_supplies_evidence(self):
        for key, value in (("holding_puan", 0), ("oneri", "Dene"), ("verdict", "Maybe")):
            self.reject(key, reader={**READ, key: value})
        self.reject("missing evidence field", reader={k: v for k, v in READ.items() if k != "not"})
        self.reject("new file", reader=dict(READ, gelir_puan=3), append=False)

    def test_lead_cannot_rewrite_evidence_or_score_unread_items(self):
        self.reject("changed facts", decisions=[dict(LEAD, ne_bu="Replacement")])
        self.reject("unread", decisions=[LEAD, dict(LEAD, id="2")])

    def test_one_complete_decision_per_read_item(self):
        self.reject("missing", decisions=[])
        self.reject("duplicate", decisions=[LEAD, LEAD])
        for key in LEAD.keys() - {"id"}:
            self.reject("missing " + key, decisions=[{k: v for k, v in LEAD.items() if k != key}])
        for bad in ("  ", 42):
            self.reject(repr(bad), decisions=[dict(LEAD, holding_neden=bad)])

    def test_scores_are_strict_integers_in_range(self):
        for score in (-1, 4, True, 1.5, "2", None):
            self.reject(repr(score), decisions=[dict(LEAD, teknoloji_puan=score)])


if __name__ == "__main__":
    unittest.main()

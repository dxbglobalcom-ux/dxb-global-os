"""Finishing pass 2: letters that the reader made of a drawing's lines are no name (contract 7.2, rule 5)."""
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from harness import DELETE, Isolated, NoDesktop
with NoDesktop():
    from asking import Named
    from legible import is_a_name
from finishing_bench import BOTH, FinishingRun

# Read on the hidden desktop on 2026-12-24 in Files' icon view, with the English data and with the Turkish.
SCRIBBLES = ("Lh——Uh[aEyESy", "[6h—UhLLELES=py", "L—hULh(EpES=y", "se", "_ ce", "—_ ce EF", "— | se", "=a. | =~", "_ es", "[66h Epy", "aN =a — —_——",
             "IN a— f — —_——", "l= i:", "lll => lll =", "em =u. |", "7 hr =* |", "— ES | NyyeSy", "EyyyES=y", "— iui if", "> _ | SSeS", "ee B",
             "N @ = B", "=% I ee", "moı—ıı", "— PP İ", "2 = | e İ Ş", "A =% I H B f", "= |", "", None)
NAMES = ("Sil", "Gönder", "Öde", "Üzerine Yaz", "Kaydetmeden Kapat", "İptal", "Kaydet", "Aç", "OK", "SİL", "KALDIR", "Çöpe Taşı", "Yapıştır",
         "sil-beni.txt sil-beni.txt", "[= | sikbeni.txt [= | sikbeni.txt", "raportxt re raportxt re", "Dy keasor OB kaso", "F benemeğ B benemeğ",
         "W eesim png W esim png", "ğ klasör |", "1g sikbeni.txt ti 1g sil-beni.txt te", "Move to Trash Deleti Move to Trash Delet", "] Replace Replace",
         "YouTube", "LibreOffice", "Ctrl+S Save", "中文", "Удалить")


class Legible(Isolated):
    def test_R78_scribbles_and_names(self):
        for written in SCRIBBLES:
            with self.subTest(written=written):
                self.assertFalse(is_a_name(written))
        for written in NAMES:
            with self.subTest(written=written):
                self.assertTrue(is_a_name(written))


class Icon(FinishingRun):
    def test_R79_a_click_on_a_drawing_is_asked(self):
        self.namer.default = Named(None, SCRIBBLES[0])
        self.launch([["click 1033 291"]], request=DELETE, approve=BOTH)
        self.question(5, "click 1033 291")
        self.client.answer(False)
        self.no()
        self.assertEqual(self.calls, [])

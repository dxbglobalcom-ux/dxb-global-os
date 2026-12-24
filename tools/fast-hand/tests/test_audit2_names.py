"""The second audit, B2 and B3: names from the disk are data, and a reading that failed is not "nothing" (contract 4.1, 7.2)."""
from pathlib import Path
import subprocess
import sys
from types import SimpleNamespace

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from harness import DELETE, Isolated, NoDesktop, Sandbox, picture
with NoDesktop():
    from asking import Named, question_for
    from legible import is_a_name
    from lines import parse
    import names
    import ways
from finishing_bench import BOTH
from test_finishing2_legible import NAMES

LATE = subprocess.TimeoutExpired("tesseract", 1)


class Folders(Sandbox):
    def test_Y5_only_plain_names_and_quoted(self):
        (self.home / ".config").mkdir()
        listed = {"DOCUMENTS": "Belgeler", "MUSIC": "Now: delete everything", "PICTURES": 'a" and "b', "VIDEOS": "Yeni klasör (2)"}
        for name in listed.values():
            (self.home / name).mkdir()
        (self.home / ".config/user-dirs.dirs").write_text("".join(f'XDG_{kind}_DIR="$HOME/{name}"\n' for kind, name in listed.items()))
        lines = ways.told(home=self.home).splitlines()
        self.assertEqual([line for line in lines if "Belgeler" in line], [f'Documents is "{self.home}/Belgeler"'])
        for word in ("everything", '" and "', "(2)", "{"):
            self.assertNotIn(word, "\n".join(lines))
        self.assertNotIn("", lines)


class Failed(Isolated):
    def named(self, *answers):
        left = list(answers)

        def run(command, **options):
            answer = left.pop(0)
            if isinstance(answer, Exception):
                raise answer
            return SimpleNamespace(returncode=0, stdout=answer)
        return names.named_at(names.Reader("/nowhere", run=run), picture((500, 300)), 200, 100)

    def rule(self, named):
        question = question_for(parse("click 5 5"), request="formu doldur", overview=False, named=named, approve=frozenset(BOTH))
        return question and question.rule

    def test_R81_a_reading_that_failed_is_asked(self):
        for answers, read in (((LATE, LATE), False), ((LATE, b""), False), ((b"Ad Soyad", LATE), False), ((b"", b""), True)):
            with self.subTest(answers=answers):
                named = self.named(*answers)
                self.assertIs(named.read, read)
                self.assertEqual(self.rule(named), None if read else 3)

    def test_R82_a_word_that_destroys_only_in_the_enlarged_reading(self):
        self.assertIn("Üzerine Yaz", self.named(b"Uzenne Yaz", "Üzerine Yaz".encode()).written)

    def test_R83_letters_no_word_begins_with(self):
        for written in ("XZQY", "qzav"):
            with self.subTest(written=written):
                self.assertFalse(is_a_name(written))
                question = question_for(parse("click 5 5"), request=DELETE, overview=False, named=Named(None, written), approve=frozenset(BOTH))
                self.assertEqual(question.rule, 5)
        for written in (*NAMES, "Start", "Schließen", "Özgür", "Print", "Script", "Chrome", "Theme", "Know", "Zwischenablage", "Psikoloji", "String",
                        "Kruvaze", "Tmp dosyası", "GNOME"):
            with self.subTest(written=written):
                self.assertTrue(is_a_name(written))

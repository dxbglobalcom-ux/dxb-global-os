"""Finishing pass 2: a save over a file this run did not make is asked (contract 7.2)."""
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from harness import Isolated, NoDesktop
with NoDesktop():
    from asking import Dialog, Named, saves
    from document import Document, shown_in
    from lines import parse
from finishing_bench import BOTH, FinishingRun, Front

CTRL_S = [("_ks", 0xFFE3, True), ("_ks", 0x73, True), ("_ks", 0x73, False), ("_ks", 0xFFE3, False)]
EDITOR = "gnome-text-editor"


class Titles(Isolated):
    def test_R74_the_file_the_front_window_shows(self):
        for title, file in (("not.txt (~/dxb-bench) - Text Editor", "~/dxb-bench/not.txt"),
                            ("ust (1) - a.txt (~/) - Text Editor", "~/ust (1) - a.txt"),
                            ("root.txt (/tmp/a b (2)/ç) - Text Editor", "/tmp/a b (2)/ç/root.txt")):
            with self.subTest(title=title):
                self.assertEqual(shown_in(EDITOR, title), Document(Path(file).expanduser()))
        for program, title in ((EDITOR, "kendi notu (Draft) - Text Editor"), ("Google Chrome", "not.txt (~/a) - Text Editor"),
                               ("org.gnome.Nautilus", "dxb-bench")):
            with self.subTest(title=title):
                self.assertEqual(shown_in(program, title), Document(None))
        for program, title in ((EDITOR, "not.txt"), ("soffice", "rapor.odt - LibreOffice Writer"), ("code", "a.py - x"), (None, "")):
            with self.subTest(title=title):
                self.assertIsNone(shown_in(program, title))


class Saves(Isolated):
    def test_R75_the_lines_that_save(self):
        ask = Dialog("Save Changes?", ("Cancel", "Discard", "Save"), "Save")
        for line, held, written, dialog in (
                ("press ctrl+s", (), None, None), ("press s", ("ctrl",), None, None), ("click 5 5", (), "Save Ctrl+S", None),
                ("click 5 5", (), "Save As… Save", None), ("click 5 5", (), "Kaydet", None), ("press return", (), None, ask)):
            with self.subTest(line=line, written=written):
                self.assertTrue(saves(parse(line), held, Named(None, written), dialog))
        for line, held, written, dialog in (
                ("press ctrl+shift+s", (), None, None), ("press s", (), None, None), ("press ctrl+a", (), None, None),
                ("click 5 5", (), "Save As…", None), ("click 5 5", (), "Farklı Kaydet", None), ("click 5 5 right", (), "Save", None),
                ("press return", (), None, None), ('type "save"', (), None, None),
                ("press return", (), None, Dialog("Save Changes?", ("Cancel", "Save"), "Cancel"))):
            with self.subTest(line=line, written=written):
                self.assertFalse(saves(parse(line), held, Named(None, written), dialog))


class Overwrite(FinishingRun):
    def setUp(self):
        super().setUp()
        self.file = self.home / "not.txt"
        self.front = Front()
        self.with_client(front=self.front)

    def shows(self, document, save_window=False):
        self.front.document = lambda: document
        if not save_window:
            self.front.file_window = lambda: None

    def test_R76_his_file_is_asked_whatever_the_flags(self):
        self.file.write_text("his")
        self.shows(Document(self.file))
        self.launch([["press ctrl+s"]], approve=BOTH)
        self.assertIn(str(self.file), self.question(2, "press ctrl+s").why)
        self.client.answer(False)
        self.no()
        self.assertEqual(self.calls, [])

    def test_R76_a_yes_holds_for_that_file(self):
        self.file.write_text("his")
        self.shows(Document(self.file))
        self.launch([["press ctrl+s", "press ctrl+s"]], approve=BOTH)
        self.question(2, "press ctrl+s")
        self.client.answer(True)
        self.finish()
        self.answers("yes")
        self.assertEqual(self.calls, CTRL_S * 2)

    def test_R76_nobody_can_tell_which_file(self):
        self.shows(None)
        self.launch([["press ctrl+s"]], approve=BOTH)
        self.question(2, "press ctrl+s")
        self.client.answer(True)
        self.finish()

    def test_R77_holds_no_file_yet_or_gone(self):
        for document in (Document(None), Document(self.file)):
            with self.subTest(document=document):
                run = Overwrite()
                try:
                    run.setUp()
                    run.shows(document)
                    run.launch([["press ctrl+s"]], approve=BOTH)
                    run.finish()
                    run.answers()
                finally:
                    run.doCleanups()

    def test_R77_holds_the_file_this_run_wrote(self):
        self.op.after = self.front.key
        self.shows(Document(self.file), save_window=True)
        self.before_line("press ctrl+s", lambda: self.file.write_text("ours"))
        self.launch([[f'type "{self.file}"', "press return", "press ctrl+s"]], approve=BOTH)
        self.finish()
        self.answers()

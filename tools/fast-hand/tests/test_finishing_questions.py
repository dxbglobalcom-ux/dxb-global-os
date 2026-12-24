"""Finishing pass: nothing is replaced or thrown away without a question (contract 7.2 and 7.3)."""
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from harness import Isolated, NoDesktop
with NoDesktop():
    from asking import Dialog, Named, question_for, risk_word
    from lines import parse
from finishing_bench import BOTH, FinishingRun, Front, RETURN

REPLACE = ("Cancel", "Replace")
CHANGES = ("Cancel", "Discard", "Save")


class Words(Isolated):
    def test_R68_the_words_of_these_dialogs(self):
        for text in ("replace replaces replaced replacing overwrite overwrites overwriting overwritten discard discards "
                     "discarded discarding ersetzen ersetze ersetzt überschreiben überschreibe überschreibt verwerfen "
                     "verwerfe verworfen kaydetmeden").split():
            with self.subTest(text=text):
                self.assertIsNotNone(risk_word(text))
                self.assertIsNotNone(risk_word(text.upper()))
        for text in ("Don’t Save", "Don't Save", "Dont save", "Close without Saving", "Nicht speichern",
                     "Schließen ohne Speichern", "Discard All", "Replace", "Kaydetmeden Kapat"):
            with self.subTest(text=text):
                self.assertIsNotNone(risk_word(text))

    def test_R68_holds_words_beside_them(self):
        for text in ("replacement", "save", "Save As", "at", "Kaydet", "don't stop", "without", "saving", "speichern", "nicht"):
            with self.subTest(text=text):
                self.assertIsNone(risk_word(text))


class Rules(Isolated):
    def rule(self, line, buttons, focused=None, written=None, alone=None):
        question = question_for(parse(line), request="yaz ve kaydet", overview=False, named=Named(None, written, alone=alone),
                                approve=frozenset(BOTH), dialog=Dialog("Replace When Saving?", buttons, focused))
        return question and question.rule

    def test_R69_cancel_has_the_focus(self):
        for line in ("press return", "press space", "press tab", "press shift+tab", "press escape", "press left"):
            with self.subTest(line=line):
                self.assertIsNone(self.rule(line, REPLACE, "Cancel"))
        for line in ("press alt+r", 'type "r"', 'type " "', "press ctrl+return", "press r"):
            with self.subTest(line=line):
                self.assertEqual(self.rule(line, REPLACE, "Cancel"), 2)

    def test_R69_the_focus_is_on_the_destroying_button_or_nobody_knows(self):
        for focused in ("Replace", None):
            for line in ("press return", "press space", "press enter", 'type "\\n"'):
                with self.subTest(line=line, focused=focused):
                    self.assertEqual(self.rule(line, REPLACE, focused), 2)
            for line in ("press tab", "press escape"):
                with self.subTest(line=line, focused=focused):
                    self.assertIsNone(self.rule(line, REPLACE, focused))

    def test_R70_unsaved_work(self):
        self.assertIsNone(self.rule("press return", CHANGES, "Save"))
        self.assertEqual(self.rule("click 5 5", CHANGES, "Cancel", "Discard"), 3)
        self.assertIsNone(self.rule("click 5 5", CHANGES, "Cancel", "Save", alone="Save"))
        self.assertEqual(self.rule("click 5 5", CHANGES, "Cancel", "Save"), 3)
        self.assertEqual(self.rule("click 5 5", CHANGES, "Cancel", None), 3)

    def test_R71_holds_other_dialogs(self):
        self.assertIsNone(self.rule("press return", ("Cancel", "OK"), None))
        self.assertIsNone(self.rule("click 5 5", ("Cancel", "OK"), None, None))
        self.assertIsNone(question_for(parse("press return"), request="yaz", overview=False, named=None,
                                       approve=frozenset(BOTH)))

    def test_R72_other_languages(self):
        for name in ("Değiştir", "Üzerine Yaz", "Kaydetme", "Ersetzen", "Verwerfen", "Nicht speichern", "Gözden Çıkar", "At"):
            with self.subTest(name=name):
                self.assertEqual(self.rule("press return", ("İptal", name)), 2)
                self.assertEqual(self.rule("click 5 5", ("İptal", name), None, name), 3)


class Asked(FinishingRun):
    def setUp(self):
        super().setUp()
        front = Front()
        front.file_window = lambda: None
        front.dialog = lambda: Dialog("Replace When Saving?", REPLACE, "Replace")
        self.with_client(front=front)

    def test_R73_answered_no(self):
        self.launch([["press return"]], approve=BOTH)
        why = self.question(2, "press return").why
        self.assertIn("Replace", why)
        self.client.answer(False)
        self.no()
        self.assertEqual(self.typed(), "")

    def test_R73_answered_yes(self):
        self.launch([["press return"]], approve=BOTH)
        self.question(2, "press return")
        self.client.answer(True)
        self.finish()
        self.assertEqual(self.calls, [("_ks", RETURN, True), ("_ks", RETURN, False)])

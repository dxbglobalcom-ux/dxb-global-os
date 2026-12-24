"""The second audit, A1 and A2: what cannot be read is asked, and a yes is for what was seen (contract 7.2, 7.3)."""
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from harness import Isolated, NoDesktop
with NoDesktop():
    import asking
    from asking import Dialog, Named, question_for, risk_word
    from document import Document
    from lines import parse
from finishing_bench import BOTH, FinishingRun, Front, RETURN

REPLACE = ("Replace", "Cancel")
PLACE = (1720, 720)


def rule(line, **known):
    known = {"named": None, **known}
    question = question_for(parse(line), request="yaz ve kaydet", overview=False, approve=frozenset(BOTH), **known)
    return question and question.rule


class NotKnown(Isolated):
    def test_Q1_a_window_that_could_not_be_read(self):
        for line, held in (("press return", ()), ("press space", ()), ("press ctrl+return", ()), ("press alt+r", ()), ("press r", ("alt",)),
                           ('type "x\\n"', ()), ('type " "', ())):
            with self.subTest(line=line):
                self.assertEqual(rule(line, dialog=asking.NOT_READ, held=held), 2)
        for line in ('type "plain text"', "press r", "press tab", "press escape", "press ctrl+a"):
            with self.subTest(line=line):
                self.assertIsNone(rule(line, dialog=asking.NOT_READ))

    def test_Q2_the_button_or_entry_that_has_the_keyboard(self):
        for focused, wanted in (("Move to Trash", 3), ("Üzerine Yaz", 3), ("", 3), ("Open", None), (None, None)):
            for line in ("press return", "press space"):
                with self.subTest(focused=focused, line=line):
                    self.assertEqual(rule(line, focused=focused), wanted)
        self.assertIsNone(rule("press down", focused="Move to Trash"))


class Words(Isolated):
    def test_Q7_the_kin_of_uzerine_yaz_count_everywhere(self):
        for text in ("Üzerine Yaz", "ÜZERİNE YAZ", "Üzerine yazılsın", "Değiştir", "Gözden Çıkar", "Kaydetme", "Değişiklikleri At"):
            with self.subTest(text=text):
                self.assertIsNotNone(risk_word(text))
                self.assertEqual(rule("click 5 5", named=Named(None, text)), 3)
        for text in ("üzerine", "at", "kaydet", "Look at this", "değişiklikler"):
            with self.subTest(text=text):
                self.assertIsNone(risk_word(text))

    def test_Q8_a_click_beside_a_button_that_destroys(self):
        dialog = Dialog("Replace When Saving?", REPLACE, "Cancel")
        for written, alone, wanted in (("OK", None, 3), ("Cancel", None, 3), ("Cancel Replace", "Replace", 3), (None, None, 3),
                                       ("Cancel Replace", "Cancel", None)):
            with self.subTest(written=written, alone=alone):
                self.assertEqual(rule("click 5 5", named=Named(None, written, alone=alone), dialog=dialog), wanted)


class Yes(FinishingRun):
    def setUp(self):
        super().setUp()
        self.front = Front()
        self.front.file_window = lambda: None
        self.with_client(front=self.front)

    def asks(self, focused, buttons=REPLACE):
        self.front.dialog = lambda: Dialog("Replace When Saving?", buttons, focused)

    def test_Q3_a_run_whose_front_window_could_not_be_read(self):
        self.front.dialog = lambda: asking.NOT_READ
        self.launch([["press return"]], approve=BOTH)
        self.question(2, "press return")
        self.client.answer(False)
        self.no()
        self.assertEqual(self.calls, [])

    def test_Q4_the_focus_has_moved_when_the_yes_comes(self):
        self.asks("Replace", (*REPLACE, "Discard"))
        self.launch([["press return"], ["press return"]], approve=BOTH)
        self.question(2, "press return")
        self.asks("Discard", (*REPLACE, "Discard"))
        self.client.answer(True)
        self.question(2, "press return", 2)
        self.assertEqual(self.calls, [])
        self.client.answer(False)
        self.no()
        self.refusal("question")

    def test_Q4_holds_nothing_has_changed(self):
        self.asks("Replace")
        self.launch([["press return"]], approve=BOTH)
        self.question(2, "press return")
        self.client.answer(True)
        self.finish()
        self.assertEqual(self.calls, [("_ks", RETURN, True), ("_ks", RETURN, False)])

    def test_Q4_after_a_late_yes(self):
        self.asks("Replace", (*REPLACE, "Discard"))
        self.launch([["press return"]], [['done "Bitti"']], approve=BOTH, ask_timeout_s=5)
        self.question(2, "press return")
        self.until(lambda: self.events("parked"), label="the parked task")
        self.asks("Discard", (*REPLACE, "Discard"))
        self.client.answer(True)
        self.finish(message="Bitti")
        self.assertEqual(self.calls, [])

    def test_Q5_his_file_has_changed_when_the_yes_comes(self):
        file = self.home / "not.txt"
        file.write_text("his")
        self.front.document = lambda: Document(file)
        self.launch([["press ctrl+s"]], approve=BOTH)
        self.question(2, "press ctrl+s")
        file.write_text("his, and more of it")
        self.client.answer(True)
        self.finish()
        self.refusal("question")
        self.assertEqual((self.calls, file.read_text()), ([], "his, and more of it"))

    def test_Q6_other_words_stand_under_the_click(self):
        self.namer.points[PLACE] = Named(None, "Send")
        self.launch([["click 860 360"]], approve=BOTH)
        self.question(3, "click 860 360")
        self.namer.points[PLACE] = Named(None, "Delete")
        self.client.answer(True)
        self.finish()
        self.refusal("question")
        self.assertEqual(self.calls, [])

"""What a yes covers, asked once more right before the press, and what the run says when it ends in the middle: points 1, 5 and 8 of the
audit of DIRECT-AMENDMENT-REAL-SCREEN.md. Every change comes behind the last look, but where a case says otherwise."""
from pathlib import Path
import sys
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from harness import NoDesktop
from real_bench import BOTTOM, CLICK, LEFT, RETURN, RIGHT, TOP, Document, Field, Named, RealRun, letters

with NoDesktop():
    from asking import Dialog
    import telling

DELETE, SHIFT = 0xFFFF, 0xFFE1
BOX = f"click {(LEFT + 500) // 2} {(TOP + 230) // 2}"
IN_PART = "Bir kısmını yaptım. Siz cevap verirken ekran değişti, orada durdum. Gerisi size kaldı."
NOT_DONE = "Yapmadım: siz cevap verirken ekrandaki değişti. Gerisi size kaldı."


class AMessage(RealRun):
    def setUp(self):
        super().setUp()
        self.chat = self.show(Document(self))

    def is_told(self):
        """The program tells the text of its field; `self.holds`: another than it shows."""
        self.holds = None
        self.keyboard.told = lambda: Field("f", "text", "", self.chat.text if self.holds is None else self.holds)

    def asked_to_send(self):
        self.go([BOX, 'type "approved A"'], ["press return"])
        self.assertEqual(self.asked("send")["text"], "approved A")

    def not_sent(self):
        end = self.over("left", "changed", timeout=20)
        self.assertEqual((self.pressed(RETURN), self.kinds()), (0, ["send"]))
        return end

    def test_the_field_holds_another_text_by_the_last_look(self):
        self.is_told()
        self.asked_to_send()
        self.holds = "changed B"
        self.say(True)
        self.not_sent()

    def test_the_field_holds_another_text_behind_the_last_look(self):
        self.is_told()
        self.right_before_the_press(lambda: setattr(self, "holds", "changed B"))
        self.asked_to_send()
        self.say(True)
        self.not_sent()

    def test_the_text_that_is_only_seen_gets_a_word_more(self):
        self.right_before_the_press(lambda: (setattr(self.chat, "text", "approved A degil"), self.chat.draw()))
        self.asked_to_send()
        self.say(True)
        self.not_sent()

    def test_a_clock_beside_it_that_ticks_right_then(self):
        """Measured in the chat page, once in six: its last digit, as narrow as a mark, had changed behind the last look."""
        (x, y), wide, digits = self.chat.AT, 12 * len("approved A"), []

        def digit():
            digits.append(1)
            kind = len(digits) % 3
            self.chat.blocks = [((x + wide + 48, y + 4 * kind, x + wide + 55, y + 4 * kind + 7), 0)]
            self.chat.draw()

        def ticks():
            digit()
            self.soon(0.5, ticks)
        ticks()
        self.right_before_the_press(digit)
        self.go([BOX, 'type "approved A"'], ["press return"], first=2.5, think=1)
        self.wait(lambda: self.client.question)
        self.asked("send")
        self.say(True)
        self.over()
        self.assertEqual((self.pressed(RETURN), self.kinds()), (1, ["send"]))

    def test_the_same_text_goes(self):
        for told in (True, False):
            with self.subTest(told=told):
                run = AMessage("not_sent")
                try:
                    run.setUp()
                    if told:
                        run.is_told()
                    run.asked_to_send()
                    run.say(True)
                    run.over()
                    self.assertEqual((run.lines(), run.pressed(RETURN), run.kinds()), (["carried"] * 3, 1, ["send"]))
                finally:
                    run.doCleanups()

    def test_he_is_told_that_a_part_is_done(self):
        """Its text stands there, the Return behind it has not gone out."""
        self.right_before_the_press(lambda: (setattr(self.chat, "text", "a\nb und c"), self.chat.draw()))
        self.go([BOX, 'type "a\\nb\\n"'])
        self.asked("send")
        self.say(True)
        self.assertEqual(telling.ending(self.not_sent()).text, IN_PART)


class ADeletion(RealRun):
    def deletes(self, line, by_then):
        self.keyboard.files = ("a.txt",)
        self.go([CLICK], [line])
        self.assertEqual(self.asked("delete")["selected"], ["a.txt"])
        self.say(True)
        end = self.over(*by_then, timeout=20)
        self.assertEqual(self.kinds(), ["delete"])
        return end

    def test_another_selection(self):
        self.right_before_the_press(lambda: setattr(self.keyboard, "files", ("b.txt",)))
        end = self.deletes("press delete", ("left", "changed"))
        self.assertEqual((self.pressed(DELETE), telling.ending(end).text), (0, NOT_DONE))

    def test_another_selection_between_shift_and_delete(self):
        """Shift alone has done nothing: he is not told that a part is done, only that the last step was broken off."""
        self.page.on_key = lambda name: name == "shift" and setattr(self.keyboard, "files", ("b.txt",))
        end = self.deletes("press shift+delete", ("left", "changed"))
        self.assertEqual((self.pressed(SHIFT), self.pressed(DELETE), telling.ending(end).text),
                         (1, 0, f"{NOT_DONE} Son adım yarım kalmış olabilir, ekrana bakın."))

    def test_the_same_selection(self):
        self.deletes("press shift+delete", ("done", None))
        self.assertEqual((self.lines(), self.pressed(DELETE)), (["carried"] * 2, 1))


class AWindowThatAsks(RealRun):
    def test_another_question_of_the_program(self):
        def asks(n):
            self.dialog, self.focused = Dialog("a.txt silinsin mi?", ("Vazgeç", "Sil"), "Sil"), "Sil"
        self.page.on_click = asks
        self.right_before_the_press(lambda: setattr(self, "dialog", Dialog("Bütün klasör silinsin mi?", ("Vazgeç", "Sil"), "Sil")))
        self.go([CLICK], ["press return"])
        self.asked("window_asks")
        self.say(True)
        self.over("left", "changed", timeout=20)
        self.assertEqual((self.pressed(RETURN), self.kinds()), (0, ["window_asks"]))


class SeveralPresses(RealRun):
    def test_the_second_press_of_an_approved_click_does_not_go(self):
        """The first one has brought another page: the run ends, says that a part is done, and the brain does not get the rest."""
        def page(shift):
            self.page.still = [((1300, 1170, 1500, 1230), 200), *letters(1340, 1192, 3)] + [
                letter for n in range(5) for letter in letters(LEFT + 60, 520 + 30 * n, 130, shift)]
            self.page.draw()
        page(0)
        self.page.on_click = lambda n: page(6)
        self.namer.default = Named(None, "Sil")
        self.go(["click 700 600 x3"], ["click 700 600 x3"])
        self.asked("risk_name")
        self.say(True)
        end = self.over("left", "changed", timeout=20)
        self.assertEqual((self.presses(), self.kinds(), len(self.texts_told()), len(self.events("line"))), (1, ["risk_name"], 1, 1))
        self.assertEqual(telling.ending(end).text, IN_PART)


class AnotherWindowsYes(RealRun):
    """His yes to a window he was working in."""

    def test_another_window_stands_in_front_by_then(self):
        self.right_before_the_press(self.comes)
        again = ["press ctrl+t"]
        self.go(again, then=[again])
        self.asked("elsewhere")
        self.say(True)
        self.over("no", "front")
        self.assertEqual(self.letters(), "")

    def test_what_sends_and_deletes_there_is_asked_by_itself(self):
        chat = self.show(Document(self))
        chat.focus = 0
        self.keyboard.files = ("a.txt",)
        text = ['type "geliyorum"']
        self.go(text, then=[text, ["press return"], ["press delete"]])
        for n, kind in enumerate(("elsewhere", "send", "delete"), 1):
            self.asked(kind, n)
            self.say(True, n)
        self.over()
        self.assertEqual((self.kinds(), chat.text, self.pressed(RETURN), self.pressed(DELETE)),
                         (["elsewhere", "send", "delete"], "geliyorum\n", 1, 1))


class TheLine(unittest.TestCase):
    def test_a_part_is_done(self):
        end = {"ev": "end", "outcome": "left", "code": "changed", "typed": 1, "carried": 2, "cut": 0, "message": "x", "seconds": 9, "part": True}
        self.assertEqual([(line.text, line.good) for line in (telling.ending(end, "tr"), telling.ending(end, "en"))],
                         [(IN_PART, False), ("Part of it is done. The screen changed while you answered, so I stopped there. The rest is up to you.", False)])


if __name__ == "__main__":
    unittest.main()

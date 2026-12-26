"""ZC19 and ZC20 of DIRECT-AMENDMENT-REAL-SCREEN.md: what a yes rests on while the page goes on living."""
from pathlib import Path
import sys
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from harness import Isolated, NoDesktop
from real_bench import BOTTOM, CLICK, LEFT, RETURN, RIGHT, TOP, Document, Named, RealRun, letters

with NoDesktop():
    import telling

DELETE = 0xFFFF
BOX = f"click {(LEFT + 500) // 2} {(TOP + 230) // 2}"
NAME = [box for box, _ in letters(LEFT + 100, TOP + 80, 8)]


class AMessage(RealRun):
    def setUp(self):
        super().setUp()
        self.chat = self.show(Document(self))
        self.named(range(8))

    def named(self, blocks, more=()):
        """The name above the text; other letters are other blocks of it."""
        self.chat.still = [(NAME[n], 0) for n in blocks] + list(more)
        self.chat.draw()

    def answered(self, change, lively=()):
        self.chat.lively = list(lively)
        self.go([BOX, 'type "yarin geliyorum"'], ["press return"], first=2.5, think=1.5)
        self.wait(lambda: self.client.question)
        self.assertEqual(self.asked("send")["text"], "yarin geliyorum")
        change()
        self.say(True)
        self.wait(lambda: len(self.lines()) > 2)
        return self.pressed(RETURN)

    def sent(self, *how, **more):
        self.assertEqual(self.answered(*how, **more), 1, self.lines())
        self.over()

    def not_sent(self, change):
        self.assertEqual(self.answered(change), 0)
        self.over("left", "changed", timeout=20)
        self.assertEqual(self.kinds(), ["send"])

    def test_ZC19_a_clock_behind_it_and_a_wheel_before_it(self):
        (x, y), wide = self.chat.AT, 12 * len("yarin geliyorum")
        self.sent(lambda: None, lively=[(x + wide + 60, y, x + wide + 100, y + 16), (x - 80, y - 12, x - 32, y + 28)])

    def test_the_last_digit_of_a_clock_is_no_writing_mark(self):
        """Measured in the chat page: it is as narrow as one, and changes just when the first letter is on its way."""
        (x, y), wide, digits = self.chat.AT, 12 * len("yarin geliyorum"), []
        clock = x + wide + 108
        def digit():
            digits.append(1)
            kind = len(digits) % 3
            self.chat.blocks = [((clock, y + 4 * kind, clock + 7, y + 4 * kind + 7), 0)]
            self.chat.draw()
            self.soon(0.5, digit)
        def on_key(name):
            if self.chat.text == "y":
                self.chat.text = ""
                digit()
                self.soon(0.12, lambda: (setattr(self.chat, "text", "y"), self.chat.draw()))
        self.chat.on_key = on_key
        digit()
        self.sent(lambda: None)

    def test_a_clock_whose_minutes_change_with_the_first_letter(self):
        """Measured in the chat page, once in fourteen runs: at 02:47:00 more of the clock had changed than ever before, and that was taken
        for the letter; then the text could not be shown whole."""
        (x, y), wide = self.chat.AT, 12 * len("yarin geliyorum")
        clock = x + wide + 100

        def on_key(name):
            if self.chat.text == "y":       # the letter itself comes a moment later
                self.chat.blocks.append(((clock - 48, y, clock + 24, y + 15), 0))
                self.chat.text = ""
                self.soon(0.15, lambda: (setattr(self.chat, "text", "y"), self.chat.draw()))
        self.chat.on_key = on_key
        self.sent(lambda: None, lively=[(clock, y, clock + 48, y + 16)])

    def test_ZC19_a_line_that_comes_in_on_empty_ground(self):
        self.sent(lambda: self.named(range(8), more=letters(LEFT + 100, TOP + 700, 30)))

    def test_ZC19_the_red_line_under_it_goes(self):
        (x, y), red = self.chat.AT, []
        paint = self.chat.paint

        def with_it(pen):
            paint(pen)
            if red:
                pen.rectangle((x, y + 19, x + 170, y + 21), fill=(255, 0, 0))
        self.chat.paint = with_it
        self.chat.on_key = lambda name: name == "m" and red.append(1)
        self.sent(lambda: (red.clear(), self.chat.draw()))

    def test_ZC19_another_name(self):
        self.not_sent(lambda: (setattr(self.chat, "still", [((left + 6, top - 8, right + 6, bottom - 8), 0) for left, top, right, bottom in NAME]),
                               self.chat.draw()))

    def test_ZC19_a_second_name_behind_it(self):
        self.not_sent(lambda: self.named(range(8), more=letters(LEFT + 100 + 12 * 9, TOP + 80, 6)))

    def test_ZC19_a_word_more_in_the_text(self):
        self.not_sent(lambda: (setattr(self.chat, "text", self.chat.text + " degil"), self.chat.draw()))


class Others(RealRun):
    def living(self, *boxes):
        self.page.lively = boxes or [(LEFT + 20, TOP + 700, RIGHT - 20, BOTTOM - 20)]

    def deletion(self, change=lambda: None):
        self.living()
        self.keyboard.files = ("a.txt",)
        self.go([CLICK], ["press delete"], first=1, think=1)
        self.asked("delete")
        change()
        self.say(True)

    def test_ZC20_a_deletion_in_a_window_that_lives(self):
        self.deletion()
        self.over()
        self.assertEqual((self.lines(), self.pressed(DELETE)), (["carried"] * 2, 1))

    def test_ZC20_another_selection(self):
        self.deletion(lambda: setattr(self.keyboard, "files", ("b.txt",)))
        self.over("left", "changed", timeout=20)
        self.assertEqual(self.pressed(DELETE), 0)

    def button(self, change=lambda: None):
        self.page.still = [((1300, 1170, 1500, 1230), 200), *letters(1340, 1192, 3)]
        self.living((1800, 1100, 2300, 1300))
        self.namer.default = Named(None, "Sil")
        self.go(["click 700 600"], first=1, think=1)
        self.asked("risk_name")
        change()
        self.say(True)

    def test_ZC20_a_button_beside_what_lives(self):
        self.button()
        self.over()
        self.assertEqual((self.lines(), self.presses()), (["carried"], 1))

    def test_ZC20_other_words_under_the_point(self):
        self.button(lambda: setattr(self.namer, "default", Named(None, "Gönder")))
        self.over("left", "changed", timeout=20)
        self.assertEqual((self.presses(), self.kinds()), (0, ["risk_name"]))

    def test_the_shade_his_own_mouse_has_left_on_the_button(self):
        """It lay on the button when he was asked, and has gone to `Evet` since."""
        self.button(lambda: (setattr(self.page, "still", [((1300, 1170, 1500, 1230), 240), *letters(1340, 1192, 3)]), self.page.draw()))
        self.over()
        self.assertEqual(self.presses(), 1)


class TheLine(Isolated):
    def test_he_is_told_why_nothing_was_done(self):
        end = {"ev": "end", "outcome": "left", "code": "changed", "typed": 1, "carried": 2, "cut": 0, "message": "x", "seconds": 9}
        self.assertEqual([(line.text, line.good) for line in (telling.ending(end, "tr"), telling.ending(end, "en"))],
                         [("Yapmadım: siz cevap verirken ekrandaki değişti. Gerisi size kaldı.", False),
                          ("Not done: the screen changed while you answered.", False)])


if __name__ == "__main__":
    unittest.main()

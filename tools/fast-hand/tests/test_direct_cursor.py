"""A text he has to send himself: when nothing shows that the keyboard still stands in it, the line tells him to look."""
from pathlib import Path
import sys
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from direct_bench import CLICK, DirectRun

import telling

RETURN = 0xFF0D
TR = "Yazdım, göndermedim: imleç başka bir kutuda olabilir. Göndermeden önce hangi kutuda durduğuna bakın."
EN = "I typed it and did not send it: the cursor may be in another box. Look which box it is in before you send."


class TheCursor(DirectRun):
    def left(self):
        end = self.over("left", timeout=20)
        self.assertEqual((self.pressed(RETURN), end["typed"]), (0, 1))
        return telling.ending(end).text, telling.ending(end, "en").text, telling.ending(end).good

    def test_the_page_has_moved_the_keyboard_to_an_older_draft(self):
        self.page.texts[1] = "eski taslak"
        def moves_away():
            self.page.focus = 1
            self.page.draw()
        self.before_line("wait 400", moves_away)
        self.go([CLICK, 'type "yarin"'], ["wait 400"], ["press return"])
        self.assertEqual(self.left(), (TR, EN, False))

    def test_the_keyboard_is_in_the_text_and_only_the_reading_fails(self):
        self.page.misread = lambda words: "bambaska bir sey" if len(words) > 1 else words
        self.go([CLICK, 'type "yarin"', "press return"])
        self.assertEqual(self.left()[0], "Yazdım, göndermedim: metnin tamamını size gösteremiyorum. Göndermek size kaldı.")


if __name__ == "__main__":
    unittest.main()

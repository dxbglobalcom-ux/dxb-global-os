"""Cases S26, S27, R51 and C24, added while building: what a hidden desktop showed."""
from pathlib import Path
import shutil
import sys
import unittest

from PIL import Image, ImageDraw, ImageFont

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from harness import NoDesktop, Isolated, Run, picture
with NoDesktop():
    from asking import risk_word
    from eye import Look
    from names import Reader, written_at
    from scene import SceneGuard

WHITE = (255, 255, 255)


class Popups(Isolated):
    def changed_by(self, draw):
        before, after = picture(gray=255), picture(gray=255)
        draw(ImageDraw.Draw(after))
        guard = SceneGuard()
        looks = [Look(picture=shot, front="files", overview=False, t=t) for t, shot in ((9, before), (10, after))]
        guard.observe(looks[0])
        guard.planned(1, looks[0])
        guard.observe(looks[1])
        return guard.changed(1, looks[1], keys=False)

    def test_S26_white_menu_on_a_white_window(self):
        def menu(draw):  # ten entries of a real context menu: only their letters differ
            for row in range(10):
                draw.rectangle((1743, 600 + 36 * row, 1863, 612 + 36 * row), fill=(90, 90, 90))
        self.assertEqual(self.changed_by(menu), "picture")

    def test_S27_selected_icon(self):
        self.assertIsNone(self.changed_by(lambda draw: draw.rectangle((1653, 525, 1797, 659), fill=(222, 222, 222))))


try:
    FONT = ImageFont.truetype("DejaVuSans.ttf", 18)
except OSError:
    FONT = None


@unittest.skipUnless(shutil.which("tesseract") and FONT, "the reading program or the font is not installed")
class ColouredButton(Isolated):
    def test_R51_a_risk_word_on_a_coloured_button(self):
        for ground in ((27, 79, 216), (224, 27, 36)):
            for word, risk in (("Gönder", "gonder"), ("Kaldır", "kaldir"), ("Delete", "delete")):
                with self.subTest(ground=ground, word=word):
                    page = Image.new("RGB", (500, 200), WHITE)
                    draw = ImageDraw.Draw(page)
                    draw.rounded_rectangle((180, 82, 320, 118), 8, fill=ground)
                    draw.text((250, 100), word, font=FONT, fill=WHITE, anchor="mm")
                    self.assertEqual(risk_word(written_at(Reader("/nowhere"), page, 250, 100) or ""), risk)


class StoppedDrag(Run):
    def test_C24_stop_during_a_drag_drops_nothing(self):
        def after(call):
            if call[0] == "move" and len(self.calls) == 6:
                self.client.stop()
        self.op.after = after
        self.launch([["drag 10 10 200 200"]])
        self.stopped()
        self.assertEqual(self.calls[:2], [("move", 20, 20), ("button", "left", True)])
        self.assertEqual(self.calls[6:], [("_ks", 0xFF1B, True), ("_ks", 0xFF1B, False),  # audit A6: Escape first
                                          ("move", 20, 20), ("button", "left", False)])
        self.nack(["c_000000000001"], ["mouse_left"])


if __name__ == "__main__":
    unittest.main()

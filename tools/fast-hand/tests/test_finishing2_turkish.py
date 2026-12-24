"""Finishing pass 2: the picture reader reads Turkish buttons (contract 7.2, the picture reader). The real reading program and the
tool's own reading data; the pictures are made here."""
from pathlib import Path
import sys

from PIL import Image, ImageDraw, ImageFont

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from harness import Isolated, NoDesktop
with NoDesktop():
    from asking import risk_word
    import fasthand
    from legible import is_a_name
    from names import Reader, written_at

HOME = Path("~/.local/share/dxb/fast-hand").expanduser()
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
ASKED = {"Sil": True, "Gönder": True, "Öde": True, "Üzerine Yaz": False, "Kaydetmeden Kapat": True, "İptal": False, "Kaydet": False}
GROUNDS = {"white": ((250, 250, 250), (30, 30, 30)), "blue": ((53, 132, 228), (255, 255, 255))}


def button(words, size, ground):
    """A page with one button in its middle."""
    page, (paper, ink) = Image.new("RGB", (700, 300), (246, 245, 244)), GROUNDS[ground]
    draw, font = ImageDraw.Draw(page), ImageFont.truetype(FONT, size)
    wide = draw.textlength(words, font=font) / 2 + 16
    draw.rounded_rectangle((350 - wide, 150 - size, 350 + wide, 150 + size), 7, fill=paper, outline=(200, 200, 200))
    draw.text((350, 150), words, font=font, fill=ink, anchor="mm")
    return page


def _low(text):
    return text.replace("İ", "i").lower()


class Turkish(Isolated):
    def test_R80_buttons_at_the_sizes_a_screen_shows(self):
        reader = Reader(HOME, fasthand.LANGUAGES)
        for words, asked in ASKED.items():
            for size in (14, 16):
                for ground in GROUNDS:
                    with self.subTest(words=words, size=size, ground=ground):
                        written = written_at(reader, button(words, size, ground), 350, 150)
                        self.assertIn(_low(words), _low(written or ""))
                        self.assertTrue(is_a_name(written))
                        self.assertEqual(risk_word(written, misread=True) is not None, asked)

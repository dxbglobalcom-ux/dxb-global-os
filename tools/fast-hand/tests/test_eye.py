from io import BytesIO
from pathlib import Path
import sys
import time

from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from harness import NoDesktop
with NoDesktop():
    from eye import PictureEye, encode
from harness import Sandbox, picture


class PictureTests(Sandbox):
    def test_static_eye_and_repeatable_encoding(self):
        path = self.home / "still.png"
        picture((121, 83), box=(1, 2, 20, 45)).save(path)
        eye = PictureEye(path)
        self.addCleanup(eye.close)
        self.assertEqual(eye.screen, (121, 83))
        before = time.monotonic()
        first = eye.look()
        self.assertTrue(before <= first.t <= time.monotonic())
        self.assertIsNone(first.front)
        self.assertIs(first.overview, False)
        self.assertEqual(first.picture.mode, "RGB")
        self.assertEqual(first.picture.getpixel((10, 10)), (60, 60, 60))
        self.assertEqual(first.picture.getpixel((120, 82)), (250, 250, 250))
        raw, w, h = encode(first, 0.5)
        self.assertEqual((w, h), (60, 42))
        with Image.open(BytesIO(raw)) as im:
            self.assertEqual((im.format, im.size), ("JPEG", (60, 42)))
            im.load()
        eye.restart()
        self.assertEqual(encode(eye.look(), 0.5), (raw, 60, 42))

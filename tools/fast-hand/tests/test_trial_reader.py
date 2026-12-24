"""Decision T2 of the trial: the picture reader reads the small letters of a list of files.
The two pictures were cut out of the real screen on 2026-12-24; the real reading program reads them here."""
from io import BytesIO
from pathlib import Path
import subprocess
import sys
from types import SimpleNamespace

from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from harness import NoDesktop, Isolated, Run, DELETE, picture
with NoDesktop():
    from asking import Named, risk_word
    from names import Reader, written_at

HERE = Path(__file__).resolve().parent
ROWS = ("plain", "selected")
POINT = (1330, 424)                         # where the brain clicked: `click 665 212`


def screen_with(row):
    """A screen of the real size with the kept cut where it stood."""
    screen = picture()
    with Image.open(HERE / f"row-sil-beni-{row}.png") as cut:
        screen.paste(cut.convert("RGB"), (POINT[0] - cut.width // 2, POINT[1] - cut.height // 2))
    return screen


class SmallLetters(Isolated):
    def test_R64_the_file_name_the_trial_misread(self):
        for row in ROWS:
            for beside, below in ((0, 0), (-60, 0), (60, 0), (110, 0), (0, -9), (0, 9)):
                with self.subTest(row=row, beside=beside, below=below):
                    written = written_at(Reader("/nowhere"), screen_with(row), POINT[0] + beside, POINT[1] + below)
                    self.assertRegex(risk_word(written or "", misread=True) or written or "nothing read", "^sil")

    def read(self, *answers):
        """`written_at` with a program that gives these answers in turn, and the calls it got."""
        calls, left = [], list(answers)

        def run(command, **options):
            calls.append(options)
            answer = left.pop(0)
            if isinstance(answer, Exception):
                raise answer
            return SimpleNamespace(returncode=0, stdout=answer)
        return written_at(Reader("/nowhere", run=run), picture((500, 300)), 200, 100), calls

    def test_R65_as_it_is_and_three_times_larger(self):
        written, calls = self.read(b"sibbeni.txt\n", b"sil-beni.txt\n")
        self.assertEqual(written, "sibbeni.txt sil-beni.txt")
        self.assertEqual([Image.open(BytesIO(call["input"])).size for call in calls], [(300, 40), (900, 120)])
        self.assertEqual([call["timeout"] for call in calls], [1.0, 1.0])

    def test_R65_one_reading_that_fails_leaves_the_other(self):
        late = subprocess.TimeoutExpired("tesseract", 1)
        self.assertEqual(self.read(b"", b"sil-beni.txt")[0], "sil-beni.txt")
        self.assertEqual(self.read(late, b"sil-beni.txt")[0], "sil-beni.txt")
        self.assertEqual(self.read(b"Ad Soyad", late)[0], "Ad Soyad")
        self.assertIsNone(self.read(late, FileNotFoundError())[0])

    def test_R67_an_enlarged_reading_brings_a_question_and_never_spares_one(self):
        """Enlarged, the lines of a file's icon become words (these are real ones); rule 5 must still ask there."""
        self.assertIsNone(self.read(b"", "ane = Al ee ‘ime ctece mess os".encode())[0])
        self.assertEqual(self.read(b"= |", b"ees rt Jy")[0], "= |")
        self.assertEqual(self.read(b"Kaydet", b"Kaydet")[0], "Kaydet")


class SmallLettersInARun(Run):
    def test_R66_a_click_on_that_row_is_asked_whatever_the_flags(self):
        for row in ROWS:
            with self.subTest(row=row):
                run = SmallLettersInARun()
                try:
                    run.setUp()
                    run.eye.set(picture=screen_with(row))
                    run.namer = lambda x, y: Named(None, written_at(Reader("/nowhere"), run.eye.look().picture, x, y))
                    run.launch([["click 665 212"]], request=DELETE, approve=("return", "unnamed"), patience_s=5, ask_timeout_s=5)
                    run.question(3, "click 665 212")
                    self.assertIs(run.client.answer(False), True)
                    run.no()
                    self.assertEqual(run.calls, [])
                finally:
                    run.doCleanups()

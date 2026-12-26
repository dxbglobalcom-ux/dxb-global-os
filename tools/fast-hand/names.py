"""Reads the words around a point from the picture, with the tesseract program."""
from concurrent.futures import ThreadPoolExecutor
from io import BytesIO
import os
from pathlib import Path
import subprocess

from PIL import Image, ImageChops

from asking import Named, destroys

BOX = (300, 40)      # pixels around the point
LIMIT_S = 1.0
PAGE_S, VALUE_S = 8, 3
ONE_ROW = 60         # pixels: a box as high as this holds one row of letters
LARGER = 3           # small letters are misread at their own size (`sil-beni.txt` as `sibbeni.txt`)
GROUND = 24          # a pixel this close to the button's colour is still the button
ROUND_CORNER = 3     # pixels cut off at a button's edges


class Unread(Exception):
    """The reading failed: nobody knows what stands there."""


class Reader:
    """Called with a picture and a point; gives the words there, or `None` when there are none; `Unread` when it failed.
    `enlarged`: how many times larger the reading program gets them."""

    def __init__(self, home, languages=("tur", "deu", "eng"), run=subprocess.run):
        self._data = Path(home) / "tessdata"
        self._languages = languages
        self._run = run

    def __call__(self, picture, x, y, enlarged=1):
        try:
            done = self._run(["tesseract", "-", "-", "--psm", "6", *self._language()],
                             input=_around(picture, x, y, enlarged), capture_output=True, timeout=LIMIT_S)
            words = " ".join(done.stdout.decode("utf-8", "replace").split())
        except Exception as exc:
            raise Unread from exc
        if done.returncode:
            raise Unread
        return words or None

    def words_in(self, picture, box, page=False):
        """The words in a box of the picture, as they are, `""` for none; `page`: it is a whole page, with its words anywhere. A page
        full of text takes 5 s."""
        out = BytesIO()
        picture.crop(box).save(out, "PNG", compress_level=1)
        layout = "11" if page else "7" if box[3] - box[1] <= ONE_ROW else "6"
        try:
            done = self._run(["tesseract", "-", "-", "--psm", layout, *self._language()], input=out.getvalue(), capture_output=True,
                             timeout=PAGE_S if page else VALUE_S, env=os.environ | {"OMP_THREAD_LIMIT": "1"})
        except Exception as exc:
            raise Unread from exc
        if done.returncode:
            raise Unread
        return " ".join(done.stdout.decode("utf-8", "replace").split())

    @property
    def data(self):
        """`(folder, languages)` of our own reading data when it is all there, else `None`."""
        there = all((self._data / f"{language}.traineddata").exists() for language in self._languages)
        return (str(self._data), "+".join(self._languages)) if there else None

    def _language(self):
        """Our own reading data, or the system's English. `--oem 1`: ours holds an older reading method too, which would run beside the
        newer one and double the time (measured)."""
        return ["--tessdata-dir", self.data[0], "-l", self.data[1], "--oem", "1"] if self.data else ["-l", "eng"]


def written_at(reader, picture, x, y):
    """The words at a point (see `named_at`), or `None`."""
    return named_at(reader, picture, x, y).written


def named_at(reader, picture, x, y, name=None):
    """What the picture says at a point, beside its accessible `name`: the words around it, and on the coloured button it lies on. A small
    button on a page of another colour is hardly read from the plain picture (measured
    with nine risk words on blue: 1 against 8), so it is also read alone, dark on white.

    Both are read enlarged too, for small letters. Enlarged, the lines of an icon often become
    words, so that reading counts only with a word in it that destroys: it may bring a question, not spare one."""
    failed = []

    def read(place, enlarged=1):
        try:
            return reader(*place, enlarged)
        except Unread:
            failed.append(place)
            return None

    places = [(picture, x, y)]
    if button := _button(picture, x, y):
        places.append((button, BOX[0] // 2, BOX[1] // 2))
    with ThreadPoolExecutor(len(places)) as side_by_side:
        found = list(side_by_side.map(read, places))
        larger = list(side_by_side.map(lambda place: read(place, LARGER), places))
    alone = found[1] if button else None
    found += [words for words in larger if destroys(words or "", misread=True)]
    return Named(name, " ".join(filter(None, found)) or None, alone, read=not failed)


def _button(picture, x, y):
    """The button under the point as dark letters on white, or `None` where the ground
    does not end within the box: there the plain picture says it all."""
    around, x, y = cut(picture, x, y)
    near = around.crop((max(x - 20, 0), max(y - 12, 0), x + 20, y + 12))
    ground = max(near.getcolors(near.width * near.height))[1]
    away = ImageChops.difference(around, Image.new("RGB", around.size, ground)).split()
    away = ImageChops.lighter(ImageChops.lighter(*away[:2]), away[2])
    across, down = away.point([255 if level < GROUND else 0 for level in range(256)]).getprojection()
    (left, right), (top, bottom) = _stretch(across, x), _stretch(down, y)
    if (right - left, bottom - top) == around.size:
        return None
    if min(right - left, bottom - top) <= 2 * ROUND_CORNER:
        return None
    letters = ImageChops.invert(away).crop((left + ROUND_CORNER, top + ROUND_CORNER,
                                            right - ROUND_CORNER, bottom - ROUND_CORNER))
    page = Image.new("L", BOX, 255)
    page.paste(letters, ((BOX[0] - letters.width) // 2, (BOX[1] - letters.height) // 2))
    return page


def _stretch(marks, at):
    """The unbroken run of marked places around `at`, as (first, one past the last)."""
    first = last = at
    while first > 0 and marks[first - 1]:
        first -= 1
    while last < len(marks) and marks[last]:
        last += 1
    return first, max(last, at + 1)


def cut(picture, x, y, box=BOX):
    """The box around the point, less at an edge, and the point's place in it."""
    left, top = max(x - box[0] // 2, 0), max(y - box[1] // 2, 0)
    right, bottom = x - box[0] // 2 + box[0], y - box[1] // 2 + box[1]
    return (picture.crop((left, top, min(right, picture.width), min(bottom, picture.height))), x - left, y - top)


def _around(picture, x, y, enlarged):
    out, around = BytesIO(), cut(picture, x, y)[0]
    around.resize((around.width * enlarged, around.height * enlarged), Image.Resampling.LANCZOS).save(out, "PNG")
    return out.getvalue()

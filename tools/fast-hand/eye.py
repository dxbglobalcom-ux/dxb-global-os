"""A look at the screen, and how it becomes the picture the brain gets.

The eye on the real screen is `desktop.ScreenEye`; here is the one that shows a file.
"""
from dataclasses import dataclass
from io import BytesIO
import time

from PIL import Image

QUALITIES = (85, 84, 83)    # the same picture in other bytes: no two of three in a row are alike
JPEG_QUALITY = QUALITIES[0]


@dataclass(frozen=True, kw_only=True)
class Look:
    """What the screen showed at one moment."""
    picture: Image.Image    # RGB, screen pixels
    front: str | None       # the window in front, by its program's word; "": nobody says so; None: not clear which one
    overview: bool | None   # GNOME's overview is open; None: unknown
    t: float                # time.monotonic() of when the picture was taken
    front_t: float | None = None    # of when the other fields were read; None: at `t`
    searching: bool | None = None   # the overview's search holds the keyboard; None: unknown
    place: str | None = None        # which of the compositor's windows it is
    title: str = ""                 # of the windows in `front`, for the log alone: it changes as one types
    silent: tuple[str, ...] = ()    # the programs that did not answer when `front` was read
    windows: tuple = ()             # a `front.Place` for each window shown, the lowest first; empty: not known
    holder: str | None = None       # which window has the keyboard, a dialog too; None: not known
    program: str = ""               # the program of the window in front, by the name the desktop knows it by
    belongs: bool = False           # the window with the keyboard belongs to another one of its program: a dialog, a tip
    owner: str | None = None        # to this one, by its id among `windows`; None: it belongs to none, or nobody can tell to which
    bars: tuple = ()                # the boxes of the desktop's own bars: its top bar, its dock
    menu: bool = False              # a menu or dialog of the desktop's own has the keyboard: no bound key starts anything then
    covered: tuple = ()             # the boxes our own windows cover: what is under them was not seen

    @property
    def area(self):
        """The box of the window in front, with its dialog; the whole screen when nobody knows it."""
        found = [window.box for window in self.windows if window.id in (self.place, self.holder)]
        if self.overview is True or not found:
            return 0, 0, *self.picture.size
        lefts, tops, rights, bottoms = zip(*found)
        return max(min(lefts), 0), max(min(tops), 0), min(max(rights), self.picture.width), min(max(bottoms), self.picture.height)


def frame_size(screen, scale):
    return round(screen[0] * scale), round(screen[1] * scale)


def encode(look, scale, quality=JPEG_QUALITY):
    """`(jpeg, width, height)` of the picture, shrunk by `scale`."""
    width, height = frame_size(look.picture.size, scale)
    out = BytesIO()
    look.picture.resize((width, height), Image.Resampling.BOX).save(out, "JPEG", quality=quality)
    return out.getvalue(), width, height


class PictureEye:
    """Always shows one picture file: for dry runs."""

    def __init__(self, path):
        with Image.open(path) as picture:
            self._picture = picture.convert("RGB")
        self.screen = self._picture.size

    def look(self):
        return Look(picture=self._picture, front=None, overview=False, t=time.monotonic())

    def restart(self):
        pass

    def close(self):
        pass

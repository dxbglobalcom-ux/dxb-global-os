"""A look at the screen, and how it becomes the picture the brain gets.

The eye on the real screen is `desktop.ScreenEye`; here is the one that shows a file.
"""
from dataclasses import dataclass
from io import BytesIO
import time

from PIL import Image

JPEG_QUALITY = 85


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


def frame_size(screen, scale):
    return round(screen[0] * scale), round(screen[1] * scale)


def encode(look, scale):
    """`(jpeg, width, height)` of the picture, shrunk by `scale`."""
    width, height = frame_size(look.picture.size, scale)
    out = BytesIO()
    look.picture.resize((width, height), Image.Resampling.BOX).save(out, "JPEG", quality=JPEG_QUALITY)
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

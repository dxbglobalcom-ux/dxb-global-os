"""The pictures of the user's own window that go with a question, for his eyes alone and for as long as the run goes on."""
import os

from PIL import ImageDraw

RING = 34           # pixels: the circle around the place of a click
RED = (230, 30, 30)


class Pictures:
    def __init__(self, log):
        """`log`: the path of the run's log; they lie beside it."""
        self._log = log
        self._paths = []

    def of(self, look, places, n):
        """The window as it stands, with a ring around the place of a click, in a file; for the question `n`."""
        shown, (left, top) = look.picture.crop(look.area), look.area[:2]
        for x, y in places:
            ImageDraw.Draw(shown).ellipse((x - left - RING, y - top - RING, x - left + RING, y - top + RING), outline=RED, width=4)
        path = self._log.with_name(f"{self._log.stem}-q{n}.png")
        with os.fdopen(os.open(path, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600), "wb") as out:
            shown.save(out, "PNG", compress_level=1)
        self._paths.append(path)
        return path

    def clear_away(self):
        """The run is over: they go."""
        for path in self._paths:
            path.unlink(missing_ok=True)

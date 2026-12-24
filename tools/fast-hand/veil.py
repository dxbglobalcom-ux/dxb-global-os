"""Our own windows on the user's screen, taken out of what the run sees. Pure.

The box that starts a run shows a sign while it works. The brain must not plan on it and the guard must not take its motion for
news: its window is no window of the desktop, and the ground it covers is one flat grey, of which nobody knows what is under it.
"""
import dataclasses

from PIL import Image

TITLE = "dxb-fast-hand-"
GREY = (128, 128, 128)


def is_ours(window, mark):
    return window.title == TITLE + mark


class Veil:
    """An eye through which our windows are not seen."""

    def __init__(self, eye, mark):
        """`mark`: this run's own, in the titles of its windows; another's window is like any other."""
        self._eye = eye
        self._mark = mark
        self._last = None, (), None     # a picture, the boxes covered on it, and what came of it

    @property
    def screen(self):
        return self._eye.screen

    def look(self):
        look = self._eye.look()
        ours = [window for window in look.windows if is_ours(window, self._mark) and window.id != look.holder]
        if not ours:
            return look
        covered = tuple(box for window in ours if (box := _on_the_screen(window.box, look.picture.size)))
        return dataclasses.replace(look, picture=self._covered(look.picture, covered), covered=covered,
                                   windows=tuple(window for window in look.windows if window not in ours))

    def restart(self):
        self._eye.restart()

    def close(self):
        self._eye.close()

    def _covered(self, picture, boxes):
        """The same picture gives the same one again: looks are compared by it."""
        last = self._last       # once: the hand's thread asks here too
        if last[0] is picture and last[1] == boxes:
            return last[2]
        plain = picture.copy()
        for box in boxes:
            plain.paste(Image.new("RGB", (box[2] - box[0], box[3] - box[1]), GREY), box[:2])
        self._last = picture, boxes, plain
        return plain


def _on_the_screen(box, size):
    left, top, right, bottom = max(box[0], 0), max(box[1], 0), min(box[2], size[0]), min(box[3], size[1])
    return (left, top, right, bottom) if left < right and top < bottom else None

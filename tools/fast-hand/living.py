"""What lives in the window in front: places that have changed again and again before a moment, by themselves. Pure.

A page that becomes another changes a place once; an animation, a clock, a video, falling snow change it again and again. Two looks a third
of a second apart show most of it, two looks three times as far apart what moves slowly.
"""
from collections import deque

from PIL import Image, ImageChops, ImageFilter

import grid

APART_S = 0.28      # between two samples at least, and behind an input of the hand's: what comes sooner is its own doing
SLOW = 3            # samples: so far apart are those that show slow movement
TIMES = 2           # changes, in either row
BACK_S = 10.0
MARK_WIDE = 2       # cells: a writing mark on the border of two
_ONE = [1 if level else 0 for level in range(256)]
_OFTEN = [255 if count >= TIMES else 0 for count in range(256)]


class Living:
    def __init__(self, apart=APART_S):
        """`apart`: seconds between two samples at least."""
        self._apart = apart
        self._bare = Image.new("L", grid.GRID)      # cells in which nothing was written at one of the samples
        self._window = None     # that is watched,
        self._since = 0.0       # and since when; the hand's own time is not counted
        self._last = self._slow_last = None     # squares of the sample before, and of the one `SLOW` samples before
        self._last_t, self._samples = -1e9, 0
        self._paused_at = None  # since when the hand acts
        self._quick, self._slow = deque(), deque()      # (when, the cells that had changed)

    def note(self, look, squares, last_input=None):
        """One look more, in time order. `last_input`: when the hand last did something. What changes while it types or clicks, and right
        behind it, is its own doing, and the time does not count: what lived before is as young behind it as it was."""
        window = look.holder, look.place, look.area
        if window != self._window:
            self.__init__(self._apart)
            self._window, self._since = window, look.t
        if last_input is not None and look.t < last_input + APART_S:
            if self._paused_at is not None:
                self._moves_on(look.t - self._paused_at)
            self._paused_at = look.t
            return
        if look.t - self._last_t < self._apart:
            return
        if self._paused_at is not None:
            self._paused_at = self._last = self._slow_last = None
            self._samples = 0
        self._sample(look.t, squares)

    def _sample(self, t, squares):
        if self._last is not None:
            self._quick.append((t, grid.ink(self._last, squares)))
        if self._samples % SLOW == 0:
            if self._slow_last is not None:
                self._slow.append((t, grid.ink(self._slow_last, squares)))
            self._slow_last = squares
        self._last, self._last_t, self._samples = squares, t, self._samples + 1
        if self._apart == APART_S:
            self._bare = ImageChops.lighter(self._bare, ImageChops.invert(grid.written(squares)))
        for row in (self._quick, self._slow):
            while row and row[0][0] < t - 2 * BACK_S:       # a scene may be asked about for as long again
                row.popleft()

    def _moves_on(self, seconds):
        self._quick, self._slow = (deque((when + seconds, cells) for when, cells in row) for row in (self._quick, self._slow))
        self._since += seconds

    def forget(self, now):
        """The window begins anew."""
        self._quick, self._slow = deque(), deque()
        self._last = self._slow_last = None
        self._since, self._samples, self._bare = now, 0, Image.new("L", grid.GRID)

    def kept(self):
        """All that is known now, for `lived`: when the watching began, and the changes since."""
        return self._since, tuple(self._quick), tuple(self._slow)

    def at(self, moment, still_at_it=None):
        """The cells that live, with their neighbours. `still_at_it`: only those that have changed so shortly before the moment."""
        often = self._often(moment)
        if still_at_it is not None:
            lately = Image.new("L", grid.GRID)
            for when, cells in tuple(self._quick):
                if moment - still_at_it <= when <= moment:
                    lately = ImageChops.lighter(lately, cells)
            often = ImageChops.darker(often, lately)
        return often.filter(ImageFilter.MaxFilter(3))

    def never_bare(self, moment):
        """The cells that live, without their neighbours and without those in which nothing is written in between: the last digit of a clock
        becomes another digit, a writing mark comes and goes."""
        return ImageChops.subtract(self._often(moment), self._bare)

    def larger_than_a_mark(self, moment):
        """As `at`, without a writing mark that comes and goes: where it blinks the letters appear."""
        often = self._often(moment)
        marks = often.load()
        for patch in grid.patches(often, gap=1):
            across = [x for x, _ in patch]
            if max(across) - min(across) < MARK_WIDE:
                for at in patch:
                    marks[at] = 0
        return often.filter(ImageFilter.MaxFilter(3))

    def _often(self, moment):
        often = Image.new("L", grid.GRID)
        for row in (self._quick, self._slow):
            count = Image.new("L", grid.GRID)
            for when, cells in tuple(row):      # a copy: the looks go on while the hand's thread asks
                if moment - BACK_S <= when <= moment:
                    count = ImageChops.add(count, cells.point(_ONE))
            often = ImageChops.lighter(often, count.point(_OFTEN))
        return often


def lived(kept, moment):
    """As `Living.at`, from what was `kept`."""
    known = Living()
    known._since, known._quick, known._slow = kept
    return known.at(moment)

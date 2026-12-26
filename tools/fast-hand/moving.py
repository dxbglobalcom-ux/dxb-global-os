"""What moves in the picture without the hand: places that change again and again (a video, a running terminal). Pure: it knows only the
looks it is given.
"""
from collections import deque

from PIL import Image, ImageChops

import grid
from grid import GRID

RESTLESS_PAIRS = 5         # changes inside the window below
RESTLESS_WINDOW_S = 2.0
HISTORY_S = 10.0           # how far back a look may still be planned on

_RESTLESS = [255 if count >= RESTLESS_PAIRS else 0 for count in range(256)]
_ONE = [1 if level else 0 for level in range(256)]


class Moving:
    def __init__(self):
        self._changes = deque()  # (time of the later look, cells that changed since the look before)
        self._alike = False      # the newest two looks show the same everywhere

    def note(self, look, before, now):
        """One look more, in time order. `before`, `now`: the cells of the look before it, `None`: there is none, and of this one."""
        changed = before is not None and before is not now and grid.changed(before, now)
        self._alike = before is not None and not changed
        if changed:
            self._changes.append((look.t, changed))
            self._alike = not grid.marked(changed)
        while self._changes and self._changes[0][0] < look.t - HISTORY_S:
            self._changes.popleft()

    def stands_still(self):
        """A step has run its course. When the newest two pictures are alike everywhere, what moved before (a window
        that opened, the overview) was the step's own doing, and no place counts as restless for it."""
        if self._alike:
            self._changes.clear()

    def restless(self, at):
        """Cells that changed again and again in the time before `at`."""
        counts = Image.new("L", GRID)
        for stamp, cells in list(self._changes):    # a copy: the looks go on while the hand's thread asks
            if at - RESTLESS_WINDOW_S <= stamp <= at:
                counts = ImageChops.add(counts, cells.point(_ONE))
        return counts.point(_RESTLESS)

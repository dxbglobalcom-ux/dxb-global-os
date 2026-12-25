"""What moves in the picture without the hand: places that change again and again (a video, a running terminal), and places that have
changed long after the hand's last step. Pure: it knows only the looks it is given.
"""
from collections import deque

from PIL import Image, ImageChops

import grid
from grid import GRID

RESTLESS_PAIRS = 5         # changes inside the window below
RESTLESS_WINDOW_S = 2.0
HISTORY_S = 10.0           # how far back a look may still be planned on
BY_ITSELF_S = 3.0          # after the hand's last step: what changes later has changed without it

_RESTLESS = [255 if count >= RESTLESS_PAIRS else 0 for count in range(256)]
_ONE = [1 if level else 0 for level in range(256)]


class Moving:
    def __init__(self):
        self._changes = deque()  # (time of the later look, cells that changed since the look before)
        self._alike = False      # the newest two looks show the same everywhere
        self._its_window = None
        self.by_itself = Image.new("L", GRID)   # cells of that window that have changed without the hand

    def note(self, look, before, now, acted):
        """One look more, in time order. `before`, `now`: the `(cells, squares)` of the look before it and of this one, `acted`: when
        the hand last did something, `None`: nobody tells."""
        changed = before and before[0] is not now[0] and grid.changed(before[0], now[0])
        if acted is not None:
            window = look.place, look.holder, look.area, look.title
            if window != self._its_window:
                self._its_window, self.by_itself = window, Image.new("L", GRID)
            elif changed and look.t > acted + BY_ITSELF_S:
                moved = ImageChops.lighter(changed, grid.ink(before[1], now[1]))
                self.by_itself = ImageChops.lighter(self.by_itself, ImageChops.darker(moved, grid.seen_of(look)))
        self._alike = before is not None and not changed
        if changed:
            self._changes.append((look.t, changed))
            self._alike = not grid.marked(changed)
        while self._changes and self._changes[0][0] < look.t - HISTORY_S:
            self._changes.popleft()

    def another_page(self):
        """What moved by itself on the old page is forgotten."""
        self.by_itself = Image.new("L", GRID)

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

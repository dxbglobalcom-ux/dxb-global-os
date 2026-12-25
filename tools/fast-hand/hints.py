"""The hints that open under the hand's own resting mouse. A program shows one when the mouse has lain still for a moment, and takes it
away when it goes: that is no news of the page.

A hint is a small window without the keyboard that says what the program itself calls the thing under the mouse (measured in Files and
the text editor). One that says anything else, or a thing whose program tells no names, is a window like any other.
"""
import asyncio
from collections import Counter

import doing
import ink
from names import Unread

HIGH, WIDE = 80, 700    # pixels at most (measured: 34 high, 100 to 203 wide)
BETWEEN_ROWS = 4        # pixels: in the gap of 2 between two rows the mouse still means one of them, and the program names neither (measured)
READINGS = 5            # of a window that is not one: while it fades in its words are misread


class Hints:
    def __init__(self, run, watch, keyboard, read, hand):
        """`keyboard`, `read`: as in `desk.Desk`; `hand.pointer`: where the hand has left the mouse."""
        self._run = run
        self._watch = watch
        self._keyboard = keyboard
        self._read = read
        self._hand = hand
        self._known = set()     # windows, as they stood, that are hints
        self._read_in_vain = Counter()      # the others, and how often

    async def keep_noticing(self):
        """Until the run is over: a hint that has gone can no longer be read."""
        while self._read is not None:
            await self._run.nap(self._run.settings.min_gap_s)
            await asyncio.to_thread(self._among, self._watch.peek())

    def come_or_gone(self, before, look):
        """The `doing.Doing` of those that stand on one of the two looks alone, or `None`: there is none, or another window has come
        too. `before`: a look or a scene."""
        now = self._among(look)
        if any(window not in before.windows and window not in now for window in _small_ones_in_front(look)):
            return None
        then = [window for window in before.windows if window in self._known]
        changed = {window.box for window in {*then, *now} if (window in then) != (window in now)}
        return doing.Doing(tuple(changed)) if changed else None

    def _among(self, look):
        """The hints that stand on this look; blocks for a moment (0.15 s, measured) when one has just opened."""
        small = _small_ones_in_front(look)
        for window in small:
            if window not in self._known and self._read_in_vain[window] < READINGS:
                if self._says_what_lies_under_the_mouse(window, look):
                    self._known.add(window)
                else:
                    self._read_in_vain[window] += 1
        return [window for window in small if window in self._known]

    def _says_what_lies_under_the_mouse(self, window, look):
        front = next(place for place in look.windows if place.id == look.holder)
        if self._read is None or self._hand.pointer is None:
            return False
        x, y = (at - corner for at, corner in zip(self._hand.pointer, front.at))
        names = [name for near in (0, -BETWEEN_ROWS, BETWEEN_ROWS) for name in self._keyboard.names_under(x, y + near)]
        try:
            said = names and self._read(look.picture, window.box)
        except Unread:
            return False
        return any(ink.stands(name, said) == "whole" for name in names)


def _small_ones_in_front(look):
    """One that is just closing has no size any more (measured: -1), and is none."""
    ids = [window.id for window in look.windows]
    if look.holder not in ids:
        return []
    return [window for window in look.windows[ids.index(look.holder) + 1:]
            if not window.title and 0 < window.size[0] <= WIDE and 0 < window.size[1] <= HIGH]

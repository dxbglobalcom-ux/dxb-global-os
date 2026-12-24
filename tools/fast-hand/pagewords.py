"""What the page in front speaks of, read from the picture while the brain thinks: does it ask for a card, or for a password?

A whole window takes 0.5 to 5 s to read, so nobody waits for it but a click whose own words do not say what it does.
"""
import asyncio
from contextlib import suppress
import time

from names import Unread
import target

WAIT_S = 2          # a click waits this long for a reading
STILL_S = 0.4       # the page stands still this long before it is read again
AROUND = 700        # pixels: a word this near to a click belongs to it


class PageWords:
    def __init__(self, run, watch, read):
        """`read(picture, box, page=True)`: the words there; `None`: nothing can be read."""
        self._run = run
        self._watch = watch
        self._read = read
        self._of = None         # the scene that was read last,
        self._words = None      # and what it speaks of (`target.page`); `None`: the reading failed
        self._reading = asyncio.Lock()

    async def keep_reading(self):
        """Until the run is over."""
        while self._read is not None:
            before = self._watch.peek()
            await self._run.nap(STILL_S)
            look = self._watch.peek()
            if look.overview is not True and self._watch.guard.still(before, look) and not self._is_read(look):
                await self._read_page(look)

    async def speaks_of(self, look):
        """The kinds of words on the page in front, or `None` when they could not be read in time."""
        if self._read is None:
            return None
        deadline = time.monotonic() + WAIT_S
        while not self._is_read(look):
            left = deadline - time.monotonic()
            if left <= 0:
                return None
            with suppress(TimeoutError):
                await asyncio.wait_for(asyncio.shield(self._soon(look)), left)
        return self._words

    async def around(self, look, point):
        """The kinds of words within 350 pixels of a screen pixel, or `None`."""
        x, y = point
        left, top, right, bottom = look.area
        box = (max(x - AROUND // 2, left), max(y - AROUND // 2, top), min(x + AROUND // 2, right), min(y + AROUND // 2, bottom))
        try:
            return await asyncio.wait_for(asyncio.to_thread(self._kinds, look.picture, box), WAIT_S)
        except TimeoutError:
            return None

    def _is_read(self, look):
        return self._of is not None and self._watch.guard.same(self._of, look)

    def _soon(self, look):
        return asyncio.ensure_future(self._read_page(look))

    async def _read_page(self, look):
        async with self._reading:
            if not self._is_read(look):
                scene = self._watch.guard.scene(look)
                self._words = await asyncio.to_thread(self._kinds, look.picture, look.area)
                self._of = scene

    def _kinds(self, picture, box):
        if self._read is None:
            return None
        try:
            return target.page(self._read(picture, box, page=True))
        except Unread:
            return None

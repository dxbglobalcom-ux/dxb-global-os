"""One spot clicked again and again in one answer of the brain, as in a game.

The brain takes back the rest of its answer when the newest picture shows other pixels at the place of a click than the one it planned on
(Freefall, `server/dispatch.py`, `stale`), and in a game the first click changes them. So such a click is told at once, and until the
answer has gone on or ended the brain is shown the picture it knows.
"""
import asyncio
from contextlib import suppress

NEXT_LINE_S = 0.12      # the next line of an answer comes this soon behind a result (measured: 0.01 s)


class Again:
    def __init__(self, run, watch, desk):
        self._run = run
        self._watch = watch
        self._desk = desk
        self._ahead = None      # a message that was looked at before its time

    async def next(self):
        """The next message with lines."""
        ahead, self._ahead = self._ahead, None
        return ahead or await self._run.lines.get()

    def begins(self, step):
        """This step goes out now. A click that may be the first of many keeps the picture the brain knows."""
        self._watch.holds_the_picture = self._desk is not None and self._desk.may_click_on(step)

    async def goes_on(self, item):
        """Its result was told: the next line of the same answer is the same one."""
        with suppress(TimeoutError):
            self._ahead = await asyncio.wait_for(self._run.lines.get(), NEXT_LINE_S)
        next_one = self._ahead and self._ahead[2][0]
        same = bool(next_one) and (next_one["line"], next_one["frame_seq"]) == (item["line"], item["frame_seq"])
        self._desk.spot.goes_on_clicking = self._watch.holds_the_picture = same

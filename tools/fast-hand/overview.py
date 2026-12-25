"""The way through GNOME's overview: a program is started by its name, as a person does it."""
from contextlib import suppress
import time

from lines import Step
from run import Stale
from steps import key, nowhere

OVERVIEW_S = 2


class Overview:
    def __init__(self, run, watch, questions, desk, handling, leave):
        self._run = run
        self._watch = watch
        self._questions = questions
        self._desk = desk
        self._handling = handling
        self._leave = leave

    async def search_for(self, step, scene):
        """The first half of `open`: the overview with the program selected that the line names. When something else is, the
        overview is closed again and nothing is started."""
        if self._watch.look().overview is not True:
            await self._handling.move_hand(key("press", "super"), scene)
            await self._overview_is(True)
        try:
            await self._handling.move_hand(Step(verb="type", raw=step.text, text=step.text), overview_closed)
            await self._leave.judge(step, search_left, nowhere)
            fits = await self._questions.fits(step)
        except Stale:
            if not self._desk:
                raise
            fits = False
        if not fits:
            if self._watch.look().overview is True:
                await self._handling.move_hand(key("press", "super"), nowhere)
                with suppress(RuntimeError):
                    await self._overview_is(False)
            raise Stale("result")

    async def _overview_is(self, wanted):
        deadline = time.monotonic() + OVERVIEW_S
        while self._watch.look().overview is not wanted:
            if time.monotonic() >= deadline:
                raise RuntimeError(f"the overview did not {'open' if wanted else 'close'}")
            await self._run.nap(self._run.settings.min_gap_s)


def overview_closed(look):
    return None if look.overview is True else "overview"


def search_left(look):
    """The overview has closed, or its search has not the keyboard any more: a Return would not start what it has found."""
    return overview_closed(look) or (None if look.searching is True else "result")

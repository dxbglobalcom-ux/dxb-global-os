"""`open`: a program by its name, through GNOME's overview, or a web address in the user's own browser; and the wait for their window."""
import asyncio
import time

import lines
from run import Stale
from seating import is_called
import target

WINDOW_S = 8        # until the window of a program, or of a browser with the page, is in front
SHELL_S = 1.5       # until a click on the dock or the top bar has brought one, when it brings one at all


class Opening:
    def __init__(self, run, watch, questions, desk, handling, overview, opener):
        """`opener`: as `opener.Opener`, or `None`: nobody can open an address."""
        self._run = run
        self._watch = watch
        self._questions = questions
        self._desk = desk
        self._handling = handling
        self._overview = overview
        self._opener = opener
        self.names = ()         # of the program that was opened last

    def can(self, step):
        """There is a way to open what this line names."""
        return self._opener is not None and self._desk is not None or not lines.is_an_address(step.text)

    async def select(self, step, scene):
        """The overview has selected the program the line names: a Return starts it now."""
        await self._overview.search_for(step, scene)
        self.names = self._questions.found_names

    async def show(self, step, scene):
        """The page of this address is in front, in the user's browser; `Stale` when it does not come, or no known browser would open it."""
        browser = await asyncio.to_thread(self._opener.browser, lines.scheme(step.text))
        if not target.is_a_browser(browser):
            raise Stale("result")
        before = self._watch.look()
        if why := scene(before):
            raise Stale(why)
        self._handling.acts(await asyncio.to_thread(self._hand_over, step.text))
        self._watch.stepped()

        def shows(look):
            return (look.holder != before.holder or look.title != before.title) and self._is_in_front((browser,))
        await self._watch.window_comes(shows, WINDOW_S)
        if not await asyncio.to_thread(shows, self._watch.look()):
            raise Stale("result")
        self.names = browser,

    def _hand_over(self, address):
        """The last word on it, as the hand has it before a press: a stop may have come while the browser was looked up. Gives when it went."""
        self._run.check()
        moment = time.monotonic()
        self._opener.open(address)
        return moment

    async def window_of(self, step, before):
        """After a step that may bring up a window: until it is there. `True`: a new one is in front, and has drawn itself. One that stood
        there `before` has done so long ago."""
        def another(look):
            return look.front and look.front != before.front

        if step.verb == "open":
            await self._watch.window_comes(lambda look: another(look) or self._is_in_front(self.names), WINDOW_S)
        elif step.verb == "click" and self._desk.spot.on_the_shell:
            await self._watch.window_comes(another, SHELL_S)
        look = self._watch.look()
        if not look.front or look.holder in {before.holder, *(window.id for window in before.windows)}:
            return False
        await self._watch.drawn(before)
        return True

    def _is_in_front(self, names):
        return is_called(self._desk.keyboard.program(), names)

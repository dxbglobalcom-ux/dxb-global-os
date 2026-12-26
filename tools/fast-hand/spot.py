"""What stands written at the place a click goes to, and whether that still calls for nothing: read once before the first press, and again
between two presses as soon as something written has come up there.
"""
import asyncio
import time

from asking import words_in
from front import lies_on_a_bar
from standing import same_colours
import target

READING_S = 2       # a click waits this long at most for what the page around it says


class Spot:
    def __init__(self, watch, pages, glimpse, chooses_a_file):
        """`pages`: as `pagewords.PageWords`; `glimpse(picture, x, y)`: the `asking.Named` of a place by its picture alone, fast enough to be
        asked between two presses; `chooses_a_file(step, named, look)`: the click can choose one for a browser."""
        self.on_the_shell = False   # it lies on a thing of the desktop's own: the dock, the top bar,
        self.shell_name = ()        # that is called so
        self.clicks_on = False      # the present line is a click at the place of the one before, planned on the same picture (`landing`)
        self.goes_on_clicking = False       # and so is the next one (`again`)
        self.button = None          # what the words there say (`target.button`)
        self._watch = watch
        self._pages = pages
        self._glimpse = glimpse
        self._chooses_a_file = chooses_a_file
        self._read_on = None        # the scene in which the words at the places of the present step were last read,
        self._kinds = frozenset()   # and what they call for (`_calls_for`)

    # --- before the first press ---------------------------------------------------------------
    async def lands(self, step, named, look, point):
        """The kind of question a click calls for by what is written under it and around it, or `None`."""
        self.button = target.button(named.name or named.alone or named.written) if step.verb == "click" else None
        self.on_the_shell = named.name is not None or lies_on_a_bar(look, point)
        self.shell_name = (named.name,) if named.name else ()
        if self.clicks_on and self.button in ("none", "other"):
            return None     # the click before it at this very place has been looked at
        if kind := _written_kind(named):
            return kind
        if await asyncio.to_thread(self._chooses_a_file, step, named, look):
            return "risk_name" if named.name or named.written else "no_name"
        if not named.read:
            return None
        until = time.monotonic() + READING_S
        match self.button:
            case "goes_on":
                page = await self._pages.speaks_of(look, until)
                near = await self._pages.around(look, point, until) if page is not None else None
                if page is None or near is None:
                    return "page_unread"
                return _first(page, ("pays", "signs_in")) or _first(near, ("weak_pays", "weak_signs_in", "weak_send", "weak_risk_name"))
            case "none":
                return _first(await self._pages.speaks_of(look, until) or (), ("pays", "signs_in"))
        return None

    def was_read(self, look, named):
        """The words at the places of the present step were read on this look: `named`, one for each."""
        self._read_on, self._kinds = self._watch.guard.scene(look), frozenset(map(_calls_for, named))

    def is_the_same_picture_again(self, settled, look, point):
        """The click before it, at this very place, went to a picture without words, that has kept its colours since the scene `settled`, and
        no words have come up there that call for a question."""
        return (self.clicks_on and self.button == "none" and settled is not None
                and same_colours(settled, self._watch.guard.scene(look).squares, point) and not self.asks_now(look, point))

    # --- between two presses ------------------------------------------------------------------
    def asks_now(self, look, point):
        """Since the words at this place were last read others have come up there, and they call for a question the first ones did not. Where
        nothing written has come nothing is read, and nothing is waited for."""
        if self._read_on is None or not self._watch.guard.something_written_came(self._read_on, look, point):
            return False
        named, scene = self._glimpse(look.picture, *point), self._watch.guard.scene(look)
        kind = _calls_for(named)
        if not named.read or kind and kind not in self._kinds:
            return True
        self._read_on = scene
        return False


def _calls_for(named):
    """What the words at a place call for: a kind of question, `"goes_on"`: what it is the page around it must tell; or `None`."""
    return _written_kind(named) or ("goes_on" if target.button(named.name or named.alone or named.written) == "goes_on" else None)


def _written_kind(named):
    """What the words themselves say. When the thing under the point can be read alone, a neighbour's word asks, but it is not what
    the click sends or pays."""
    itself = named.name and target.effect(named.name) or named.alone and target.effect(named.alone, misread=True)
    around = named.written and target.effect(named.written, misread=True)
    return itself or around and ("risk_name" if named.name or named.alone else around) or None


def _first(kinds, wanted):
    return next((kind.removeprefix("weak_") for kind in wanted if kind in kinds), None)

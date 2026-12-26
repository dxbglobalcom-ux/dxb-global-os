"""What each step of a run does to its seat: which windows the run has brought up, and which was the user's when it began. Pure.

A click inside a window puts the keyboard there. Any other step that brings a window to the front gives what `open` gives: keys may go
there, a text only where nothing of the user's stands. A step that brings none gives nothing: whoever has clicked an empty place of the
dock still has the user's own window in front. A window that comes up behind a click on the dock, or later than the step, and is another
one than the step has called, came by itself: keys may go there, a text never.
"""
from dataclasses import dataclass, replace
import re
import time

from front import lies_on_a_bar, top_at
import ink
from seat import is_an_empty_tab, is_fresh
from xwindow import FRAMES

ARRIVES_S = 10      # a program that starts shows its window by then
TABS = 44           # pixels: the strip at the upper edge of a browser's window that holds its tabs (measured: 41)
BRINGS = {"ctrl", "rightctrl", "alt", "rightalt", "super", "rightsuper", "return"}      # keys that bring up windows


class Seating:
    def __init__(self, seat, touched_since):
        """`touched_since(moment)`: the user has touched mouse or keyboard since."""
        self._seat = seat
        self._touched_since = touched_since
        self._his = None            # the window that had the keyboard when the run began
        self._at_first = set()      # all that stood there then
        self._taken = False         # the run has a seat in the user's window too, by a click or an `open`
        self._awaited = None        # the `_Awaited` of a step whose window is still on its way

    def begins(self, look):
        self._his, self._at_first = look.holder, {window.id for window in look.windows}

    @property
    def awaits_a_window(self):
        return self._awaited is not None and not self._awaited.another

    def has_opened(self, look):
        """The window with the keyboard was not there when the run began."""
        return bool(look.holder) and look.holder not in self._at_first

    def is_a_fresh_document(self, look):
        """The run itself has opened it, and nobody has named or saved it yet: nothing of the user's stands in it."""
        return self.has_opened(look) and is_fresh(look.title)

    def is_its_tip(self, look):
        """A tip, a greeting, a box that has come up with a window the run has opened and belongs to it: the run may close it. One that
        belongs to a window of the user's is his."""
        return look.belongs and self.has_opened(look) and look.owner is not None and look.owner not in self._at_first

    def did(self, step, before, look, *, pointer, on_the_shell, opened, program, file_window):
        """The step was carried out between these two looks. `pointer`: where it is; `on_the_shell`: a click landed on a thing of the
        desktop's own; `opened`: the names of the program it has started, or what stands on the thing it has clicked there; `program`: that
        in front now, by its shown name; `file_window`: the window in front is GNOME's for files."""
        self._awaited = None
        brought = bool(look.front) and look.holder != before.holder     # no front: nobody has the keyboard, a window may be on its way
        if step.verb == "open" or before.overview is True and look.overview is not True and "return" in step.keys:
            if brought or is_called(program, opened):
                self._given(look, clicked=False)
            else:
                self._awaited = _Awaited(before.holder, time.monotonic(), opened, his_too=True)
        elif step.verb == "click" and step.button == "left":
            if not on_the_shell and not lies_on_a_bar(before, pointer) and _lies_in(before.windows, pointer, look):
                self._given(look, clicked=True)
            else:
                self._awaited = _Awaited(before.holder, time.monotonic(), opened)
                if brought:
                    self._came(look, program)
        elif step.verb == "press" and brought and set(step.keys) & BRINGS and not self._seat.goes_along_to(look):
            self._gives_what_open_gives(look, look.holder != self._his)
        else:
            self._seat.moved(look, own_step=self._taken or look.holder != self._his, file_window=file_window)
        if step.verb == "press":
            self._seat.pressed(step.keys, new_tab=_shows_a_new_tab(before, look))
        elif step.verb == "type":
            self._seat.wrote()

    def has_come(self, look, program):
        """The window a step was to bring up has come since: `True` once."""
        if self._awaited is None or not look.front or look.overview is True:
            return False
        late = time.monotonic() - self._awaited.when > ARRIVES_S
        if look.holder == self._awaited.holder and not late:
            return False
        if look.holder == self._awaited.holder or late or self._touched_since(self._awaited.when):
            self._awaited = None
            return False
        self._came(look, program)
        return True

    def _came(self, look, program):
        """A window is in front behind the step that was to bring one up. When it is another one than the step has called, that one may still
        come."""
        awaited, self._awaited = self._awaited, None
        it_is = _is_the_one(look, program, awaited.names)
        self._gives_what_open_gives(look, look.holder != self._his or it_is and awaited.his_too, takes_texts=it_is)
        if not it_is:
            self._awaited = replace(awaited, holder=look.holder, another=True)

    def _gives_what_open_gives(self, look, may_be_taken, takes_texts=True):
        """`may_be_taken`: the user's own window only an `open` of its program gives."""
        if may_be_taken:
            self._given(look, clicked=False, takes_texts=takes_texts)
        else:
            self._seat.lost()

    def _given(self, look, clicked, takes_texts=True):
        self._taken = self._taken or look.holder == self._his
        self._seat.given(look, clicked, takes_texts)


@dataclass(frozen=True)
class _Awaited:
    holder: str | None      # the window in front until then
    when: float
    names: tuple            # that the step has called: of a program, or of a window
    his_too: bool = False   # it may be the user's own window
    another: bool = False   # one that was not called has come instead


def is_called(program, names):
    return any(program.casefold() == name.casefold() for name in names)


def _is_the_one(look, program, names):
    """This window is of the program that was called, or is called so itself, as in the overview. Of a program nobody knows its title says
    the name at its end."""
    return is_called(program, names) or is_called(look.title, names) or (
        look.program == FRAMES and is_called(re.split(" [-—] ", look.title)[-1], names))


def _lies_in(windows, point, look):
    """The point lay in the window that has the keyboard now, or in a menu or list above it. `windows`: as they stood before."""
    ids, top = [window.id for window in windows], top_at(windows, point)
    if not ids or top in (look.holder, look.place):
        return True
    return top in ids and look.holder in ids and ids.index(top) > ids.index(look.holder)


def _shows_a_new_tab(before, look):
    """The title is that of an empty tab now. When it was before too, a tab more in the strip at the upper edge tells."""
    if not is_an_empty_tab(look.title):
        return False
    left, top, right, _ = look.area
    return not is_an_empty_tab(before.title) or len(ink.boxes(before.picture, look.picture, (left, top, right, top + TABS))) > 1

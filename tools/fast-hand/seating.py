"""What each step of a run does to its seat: which windows the run has brought up, and which was the user's when it began. Pure.

A click inside a window puts the keyboard there. Any other step that brings a window to the front gives what `open` gives: keys may go
there, a text only where nothing of the user's stands. A step that brings none gives nothing: whoever has clicked an empty place of the
dock still has the user's own window in front.
"""
import time

from front import top_at
import ink
from seat import is_an_empty_tab, is_fresh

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
        self._awaited = None        # `(holder, when, names)` of a step whose window is still on its way

    def begins(self, look):
        self._his, self._at_first = look.holder, {window.id for window in look.windows}

    @property
    def awaits_a_window(self):
        return self._awaited is not None

    def has_opened(self, look):
        """The window with the keyboard was not there when the run began."""
        return bool(look.holder) and look.holder not in self._at_first

    def is_a_fresh_document(self, look):
        """The run itself has opened it, and nobody has named or saved it yet: nothing of the user's stands in it."""
        return self.has_opened(look) and is_fresh(look.title)

    def is_its_tip(self, look):
        """A tip, a greeting, a box that has come up with a window the run has opened and belongs to it: the run may close it."""
        return look.belongs and self.has_opened(look)

    def did(self, step, before, look, *, pointer, on_the_shell, opened, program, file_window):
        """The step was carried out between these two looks. `pointer`: where it is; `on_the_shell`: a click landed on a thing of the
        desktop's own; `opened`: the names of the program it has started; `program`: that in front now, by its shown name;
        `file_window`: the window in front is GNOME's for files."""
        self._awaited = None
        brought = bool(look.front) and look.holder != before.holder     # no front: nobody has the keyboard, a window may be on its way
        if step.verb == "open" or before.overview is True and look.overview is not True and "return" in step.keys:
            if brought or is_called(program, opened):
                self._given(look, clicked=False)
            else:
                self._awaited = before.holder, time.monotonic(), opened
        elif step.verb == "click" and step.button == "left":
            if not on_the_shell and _lies_in(before.windows, pointer, look):
                self._given(look, clicked=True)
            elif brought:
                self._came(look)
            else:
                self._awaited = before.holder, time.monotonic(), ()
        elif step.verb == "press" and brought and set(step.keys) & BRINGS and not self._seat.goes_along_to(look):
            self._came(look)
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
        holder, when, opened = self._awaited
        if look.holder == holder and time.monotonic() - when <= ARRIVES_S:
            return False
        self._awaited = None
        if look.holder == holder or time.monotonic() - when > ARRIVES_S or self._touched_since(when):
            return False
        self._came(look, by_name=is_called(program, opened))
        return True

    def _came(self, look, by_name=False):
        """A step has brought this window to the front; the user's own only an `open` of its program gives."""
        if look.holder != self._his or by_name:
            self._given(look, clicked=False)
        else:
            self._seat.lost()

    def _given(self, look, clicked):
        self._taken = self._taken or look.holder == self._his
        self._seat.given(look, clicked)


def is_called(program, names):
    return any(program.casefold() == name.casefold() for name in names)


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

"""What the real desktop tells of the keyboard: which field has it, what stands there, which files are selected, whose window it is,
and when it was last touched. Imported only when a real run starts; no unit test reaches it.

A browser tells nothing of its inside (measured): there `field` is `None`, and the run goes by the picture.
"""
import time

from gi.repository import Atspi, Gio, GLib

from asking import Field
from target import FILES
from tree import all_children, shown_name

CALL_MS = 500       # a clock that does not answer this fast does not answer
READING_S = 1       # a window is searched for so long at most (measured: 0.01 to 0.04 s)
KIND = ". "         # Files calls a file by its name and its kind: `a.txt. File`


class Keyboard:
    def __init__(self, bus, ask, find):
        """`ask(question, *about)`: as `asker.Asker.ask`. `find()`: the window in front, or `None`; called through `ask`."""
        self._bus = bus
        self._ask = ask
        self._find = find
        self._last = None       # the thing that had the keyboard when it was last asked
        self._things = {}       # id -> thing

    def field(self):
        """The `asking.Field` that has the keyboard, or `None` when its program tells nothing."""
        return self._quietly(self._focused)

    def text_of(self, id):
        thing = self._things.get(id)
        return self._quietly(lambda: _text(thing)) if thing else None

    def selected(self):
        """The names of what is selected in Files, or `None`."""
        return self._quietly(self._selected_files)

    def program(self):
        """The name the user knows the program in front by, `""`: nobody knows."""
        return self._quietly(self._shown_name) or ""

    def last_input(self):
        """time.monotonic() of the newest input of anybody, the hand's own too."""
        now = time.monotonic()
        idle = self._bus.call_sync("org.gnome.Mutter.IdleMonitor", "/org/gnome/Mutter/IdleMonitor/Core",
                                   "org.gnome.Mutter.IdleMonitor", "GetIdletime", None, None, Gio.DBusCallFlags.NONE, CALL_MS, None)
        return now - idle.unpack()[0] / 1000

    # --- on the asker's thread ----------------------------------------------------------
    def _quietly(self, question):
        try:
            return self._ask(question)
        except GLib.Error:
            return None

    def _focused(self):
        window = self._find()
        if window is None:
            return None
        if self._last is None or not self._still_has_it(window):
            self._last = next((thing for thing, states in self._shown(window) if states.contains(Atspi.StateType.FOCUSED)), None)
        thing = self._last
        if thing is None:
            return None
        id = f"{thing.app.bus_name}{thing.path}"
        self._things[id] = thing
        return Field(id=id, role=thing.get_role_name(), name=thing.get_name() or "", text=_text(thing))

    def _still_has_it(self, window):
        try:
            return self._last.app.bus_name == window.app.bus_name and self._last.get_state_set().contains(Atspi.StateType.FOCUSED)
        except (GLib.Error, AttributeError):
            return False

    def _selected_files(self):
        window = self._find()
        if window is None or window.get_application().get_name() != FILES:
            return None
        found = [thing for thing, states in self._shown(window)
                 if states.contains(Atspi.StateType.SELECTED) and thing.get_role_name() in ("table cell", "list item")]
        return tuple(sorted((thing.get_name() or "").rpartition(KIND)[0] or thing.get_name() for thing in found)) or None

    def _shown_name(self):
        window = self._find()
        return window and shown_name(window.get_application().get_name())

    @staticmethod
    def _shown(top):
        """`(thing, its states)` of the thing and all that shows in it."""
        deadline, waiting = time.monotonic() + READING_S, [top]
        while waiting and time.monotonic() < deadline:
            thing = waiting.pop()
            states = thing.get_state_set()
            yield thing, states
            if states.contains(Atspi.StateType.SHOWING):
                waiting.extend(all_children(thing))


def _text(thing):
    return Atspi.Text.get_text(thing, 0, -1) if thing.get_text_iface() else None

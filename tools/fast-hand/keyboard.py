"""What the real desktop tells of the keyboard: which field has it, what stands there, which files are selected and in which folder,
what a click would only select, whose window it is, and when it was last touched. Imported only when a real run starts; no unit test
reaches it.

A browser tells nothing of its inside (measured): there `field` is `None`, and the run goes by the picture.
"""
from pathlib import Path
import time

from gi.repository import Atspi, Gio, GLib

from asking import Field
from target import BUTTONS, FILES
from tree import all_children, shown_name
from xwindow import FRAMES, whose

CALL_MS = 500       # a clock that does not answer this fast does not answer
READING_S = 1       # a window is searched for so long at most (measured: 0.01 to 0.04 s)
KIND = ". "         # Files calls a file by its name and its kind: `a.txt. File`
WRITABLE = {"entry", "combo box", "search box"}     # what programs call a text field beside `text`; Firefox its address bar (measured)
LEVELS = 14         # from what lies under a point up to what a click on it presses or selects (measured: 0 to 6)
ROWS = {"table cell", "table row", "list item", "tree item"}
FILES_VIEW = "NautilusFilesView"    # as Files calls the part of its window that shows a folder
PAGES = {"document web", "document frame"}
WINDOWS = {"frame", "window", "dialog", "alert"}
INSIDE_A_FIELD = {"invalid", "panel", "text", "filler"}     # parts of a field's own; a picture in it can be a button


class Keyboard:
    def __init__(self, bus, ask, find, x):
        """`ask(question, *about)`: as `asker.Asker.ask`. `find()`: the window in front, or `None`; called through `ask`. `x`: as
        `xwindow.XWindow`."""
        self._bus = bus
        self._ask = ask
        self._find = find
        self._x = x
        self._last = None       # the thing that had the keyboard when it was last asked
        self._things = {}       # id -> thing
        self._in_a_page = {}    # id -> whether it lies in a browser's page

    def field(self):
        """The `asking.Field` that has the keyboard, or `None` when its program tells nothing. A browser's page goes on saying that a field of
        its own has it while the address bar does (measured in Chrome): then it is the bar."""
        return self._quietly(self._focused)

    def bar(self):
        """The text field of a browser's own, outside its page, that has the keyboard: its address bar; `None`: none tells that it has."""
        return self._quietly(self._beside_the_page)

    def text_of(self, id):
        thing = self._things.get(id)
        return self._quietly(lambda: _text(thing)) if thing else None

    def has_it(self, id):
        """Whether this field of before has the keyboard now. It alone is asked: this goes out before every letter."""
        thing = self._things.get(id)
        return bool(thing and self._quietly(lambda: thing.get_state_set().contains(Atspi.StateType.FOCUSED)))

    def selected(self):
        """The names of what is selected in Files, or `None`."""
        return self._quietly(self._selected_files)

    def folder(self):
        """The folder the window of Files in front shows, a `Path`, or `None`: another program is in front, or it shows no folder."""
        return self._quietly(self._shown_folder)

    def under(self, x, y):
        """What a click there would do no more than select or put the keyboard into: `"row"`, `"text"`; `None`: something else lies
        there, or its program does not tell. `x`, `y`: from the upper left corner of the window that has the keyboard."""
        return self._quietly(self._only_selects, x, y)

    def names_under(self, x, y):
        """What the program calls the thing that lies there, and what that belongs to, by names and descriptions; `()`: it does not
        tell. `x`, `y`: as in `under`."""
        return self._quietly(self._called, x, y) or ()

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
    def _quietly(self, question, *about):
        try:
            return self._ask(question, *about)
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
        return self._lies_in_a_page(thing) and self._beside_the_page() or self._as_field(thing)

    def _lies_in_a_page(self, thing):
        id = _id(thing)
        if id not in self._in_a_page:
            above = thing
            while above is not None and above.get_role_name() not in PAGES:
                above = above.get_parent()
            self._in_a_page[id] = above is not None
        return self._in_a_page[id]

    def _beside_the_page(self):
        window = self._find()
        for thing, states in self._shown(window, but_inside=PAGES) if window else ():
            if states.contains(Atspi.StateType.FOCUSED) and (field := self._as_field(thing)).role == "text":
                return field
        return None

    def _as_field(self, thing):
        id = _id(thing)
        self._things[id] = thing
        role = thing.get_role_name()
        if role in WRITABLE and thing.get_state_set().contains(Atspi.StateType.EDITABLE):
            role = "text"
        return Field(id=id, role=role, name=thing.get_name() or "", text=_text(thing),
                     part=thing.get_accessible_id() or "")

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

    def _shown_folder(self):
        """Files tells the place of each of its tabs, but not which one is in front: the title has its last name."""
        window = self._find()
        if window is None or window.get_application().get_name() != FILES:
            return None
        told = self._bus.call_sync(
            FILES, "/org/freedesktop/FileManager1", "org.freedesktop.DBus.Properties", "Get",
            GLib.Variant("(ss)", ("org.freedesktop.FileManager1", "OpenWindowsWithLocations")), None, Gio.DBusCallFlags.NONE, CALL_MS,
            None).unpack()[0]
        places = {Gio.File.new_for_uri(uri).get_path() for uris in told.values() for uri in uris}   # `None`: the trash, a search
        title = window.get_name()
        named = [place for place in map(Path, places - {None}) if title == place.name or place == Path.home() and len(places) == 1]
        return named[0] if len(named) == 1 else None

    def _only_selects(self, x, y):
        window = self._find()
        thing, inside = window and window.get_accessible_at_point(x, y, Atspi.CoordType.WINDOW), set()
        for _ in range(LEVELS):
            if thing is None:
                return None
            role, states = thing.get_role_name(), thing.get_state_set()
            if role == "text":
                return "text" if states.contains(Atspi.StateType.EDITABLE) and inside <= INSIDE_A_FIELD else None
            if role in ROWS:
                return "row" if states.contains(Atspi.StateType.SELECTABLE) else None
            # Its ground, or an empty page that is not shown: in some windows Files tells that one instead of the row (measured).
            if thing.get_accessible_id() == FILES_VIEW:
                return "row"
            if role in BUTTONS:
                return None
            inside.add(role)
            thing = thing.get_parent()
        return None

    def _called(self, x, y):
        window, names = self._find(), []
        thing = window and window.get_accessible_at_point(x, y, Atspi.CoordType.WINDOW)
        for _ in range(LEVELS):
            if thing is None or thing.get_role_name() in WINDOWS:
                break
            names += thing.get_name(), thing.get_description()
            thing = thing.get_parent()
        return tuple(filter(None, names))

    def _shown_name(self):
        window = self._find()
        if window is None:
            return None
        title = window.get_name() or ""
        program, _ = whose(window.get_application().get_name(), self._x, title)
        return title if program == FRAMES else shown_name(program)

    @staticmethod
    def _shown(top, but_inside=()):
        """`(thing, its states)` of the thing and all that shows in it. `but_inside`: roles; what lies inside such a thing is left out."""
        deadline, waiting = time.monotonic() + READING_S, [top]
        while waiting and time.monotonic() < deadline:
            thing = waiting.pop()
            states = thing.get_state_set()
            yield thing, states
            if states.contains(Atspi.StateType.SHOWING) and thing.get_role_name() not in but_inside:
                waiting.extend(all_children(thing))


def _id(thing):
    return f"{thing.app.bus_name}{thing.path}"


def _text(thing):
    return Atspi.Text.get_text(thing, 0, -1) if thing.get_text_iface() else None

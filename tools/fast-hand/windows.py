"""The real desktop's windows, as accessibility tells of them: which one is in front, the overview and its search. What the
front window shows is `frontwindow.py`'s. Imported only when a real run starts; no unit test reaches it.
"""
from contextlib import suppress
from dataclasses import replace
import threading
import time

import gi

gi.require_version("Atspi", "2.0")
from gi.repository import Atspi, Gio, GLib  # noqa: E402

from asker import Asker, Hangs  # noqa: E402
from asking import NOTHING_FOUND, Found  # noqa: E402
from front import Claim, Front, Place, is_a_bar  # noqa: E402
from frontwindow import FrontWindow  # noqa: E402
from keyboard import Keyboard  # noqa: E402
from tree import all_children, around, below, children, corner, size  # noqa: E402
from xwindow import XWindow, whose  # noqa: E402

LOOKS_APART_S = 0.05     # the eye and the window watch refresh at most this often
BARS_S = 1               # so often the shell is asked where its bars are: they go when a window fills the screen
BARS_DEEP = 3            # so many levels below the shell they lie (measured)
SEARCH_S = 1             # results arrive one after another: the wait until something is selected
UNKNOWN = {"front": None, "place": None, "title": "", "silent": (), "windows": (), "holder": None, "program": "", "belongs": False,
           "owner": None, "menu": False, "bars": ()}
CALL_MS = 500            # a program that does not answer this fast is passed over


class Windows:
    """Which window is in front, whether the overview is open and holds the keyboard, what its
    search has found, and what the shell's own buttons are called. Accessibility is asked
    from one thread only: it is not made for more."""

    # The shell knows where its own things stand. Of a program's window accessibility knows
    # the elements but not the place on the screen, so nothing inside windows is named.
    _WINDOWS_OF_PROGRAMS = ("Window group", "Top window group")     # the second stands above the first
    _NAMED_ROLES = {"button", "push button", "toggle button", "menu", "menu item", "check menu item",
                    "radio menu item", "label", "icon", "list item", "text", "entry"}

    def __init__(self, bus, own=None):
        """`own`: `ownwindows.OwnWindows`, the windows of the box that has started this run."""
        self._bus = bus
        self._own = own
        self._front = Front()
        self._x = XWindow()
        self._on_x = {}             # the X server's number of a window -> the compositor's id of it
        self._classes = {}          # a window, by its identity -> its program, as the X server has told it last
        self._stages = ()           # where the shell keeps the windows of programs
        # What `eye.Look` holds of the windows: front (as `_active`), overview, its search holds the keyboard, when this was true.
        self.now = (UNKNOWN, None, None, 0.0)
        self.known = threading.Event()
        self._closed = threading.Event()
        self._asker = Asker(lambda: Atspi.set_timeout(CALL_MS, CALL_MS))
        self.front = FrontWindow(self._asker.ask, self._front_window)
        self.keyboard = Keyboard(bus, self._asker.ask, self._front_window, self._x)
        self._thread = threading.Thread(target=self._watch, name="fast-hand-windows", daemon=True)
        self._thread.start()

    def close(self):
        self._closed.set()
        self._thread.join()
        self._asker.close()

    def name_at(self, x, y):
        """The name of the shell's own thing at a screen point (top bar, dock, overview), or `None`."""
        try:
            return self._asker.ask(self._shell_name_at, x, y)
        except GLib.Error:
            return None

    def _watch(self):
        bars, asked_at = (), 0.0
        with suppress(Hangs):       # what is known grows old then, and an old look is not trusted
            while not self._closed.wait(LOOKS_APART_S):
                began = time.monotonic()
                overview = self._overview()
                front = self._asker.ask(self._active)
                if began - asked_at >= BARS_S:
                    bars, asked_at = self._asker.ask(self._bars, bars), began
                if self._front.window is None and not overview:
                    # The front changes hands through an instant in which nobody has it.
                    self._closed.wait(LOOKS_APART_S)
                    front = self._asker.ask(self._active)
                nobody = overview or front["front"] == ""
                stage_has_it = self._asker.ask(self._search_has_the_keys) if nobody else None
                searching = stage_has_it if overview else None
                if overview:
                    # The shell has the keyboard, whatever a program says.
                    front = front | {"front": "", "place": None, "title": "", "holder": "", "program": "", "belongs": False,
                                     "owner": None}
                elif stage_has_it is False:
                    front = front | {"menu": True}
                self.now = (front | {"bars": bars}, overview, searching, began)
                self.known.set()

    def _its_own(self, thing, levels):
        """What stands so many levels below a thing of the shell's, without the windows of programs."""
        for child in children(thing) if levels else ():
            if child.get_name() not in self._WINDOWS_OF_PROGRAMS:
                yield child
                yield from self._its_own(child, levels - 1)

    def _overview(self):
        try:
            return self._bus.call_sync(
                "org.gnome.Shell", "/org/gnome/Shell", "org.freedesktop.DBus.Properties", "Get",
                GLib.Variant("(ss)", ("org.gnome.Shell", "OverviewActive")), None, Gio.DBusCallFlags.NONE,
                CALL_MS, None).unpack()[0]
        except GLib.Error:
            return None

    def _active(self):
        """The fields of `eye.Look` on the windows: the one in front, by identity, and which of the compositor's windows it and the
        one with the keyboard are, all `None` when that is not clear; its title and program; the programs that did not answer: such
        a one is passed over; all windows shown."""
        claims, silent = [], []
        for program in children(Atspi.get_desktop(0)):
            if not _answers(program):
                silent.append(_pid(program))
                continue
            for window in children(program):
                try:
                    # A program that is just ending has windows without one.
                    if window.get_state_set().contains(Atspi.StateType.ACTIVE) and window.app:
                        claims.append(Claim(
                            name=f"{program.get_name()} {window.app.bus_name}{window.path}", program=_pid(program),
                            title=window.get_name() or "", size=size(window),
                            dialog=window.get_role_name() in ("dialog", "alert"), window=window))
                except GLib.Error:
                    silent.append(_pid(program))
        stack = self._stack()
        theirs = stack and [window for window in stack if not window.title or any(_is(claim, window) for claim in claims)]
        front = self._front.of(claims, silent, theirs if stack else stack)
        windows = self._framed(stack or (), claims)
        if front is None:
            return UNKNOWN | {"silent": tuple(silent), "windows": windows}
        title = next((claim.title for claim in claims if claim.name == front.name), "")
        program, owner = self._whose(front, title)
        return {"front": front.name, "place": self._front.place, "title": title, "silent": tuple(silent), "windows": windows,
                "holder": self._front.holder, "program": program, "belongs": owner is not None, "owner": owner}

    def _whose(self, front, title):
        """`(program, owner)` as `eye.Look` has them. A window whose owner nobody knows counts as one that belongs to none."""
        name, place, holder = front.name.partition(" :")[0], self._front.place, self._front.holder
        program, owner = whose(name, self._x, title)
        if program != name:
            self._on_x[self._x.id], self._classes[front.name] = holder, program
            owner = self._on_x.get(owner)
        else:
            program, owner = self._classes.get(front.name, name), None
        return program, place if place != holder else owner

    def _bars(self, before):
        """The boxes of the shell's bars that show; those of `before` when it does not answer."""
        try:
            shell = self._shell()
            boxes = [(box.x, box.y, box.x + box.width, box.y + box.height) for thing in (self._its_own(shell, BARS_DEEP) if shell else ())
                     if thing.get_state_set().contains(Atspi.StateType.SHOWING) and (box := thing.get_extents(Atspi.CoordType.SCREEN))]
        except GLib.Error:
            return before
        screen = max((box[2:] for box in boxes), default=(0, 0))
        return tuple({box for box in boxes if is_a_bar(box, screen)})

    def _framed(self, stack, claims):
        """The windows without the shadow the compositor counts to them: it is as wide on one side as on the other (measured)."""
        frames = {self._front.holder: next((claim.size for claim in claims if claim.window == self._front.window), None)}
        return tuple(replace(window, size=frame, at=tuple(at + (outer - inner) // 2 for at, outer, inner
                                                          in zip(window.at, window.size, frame)))
                     if (frame := frames.get(window.id)) else window for window in stack)

    def _stack(self):
        """The windows the compositor shows on this workspace, from the lowest to the highest, or `None` when it does not say."""
        try:
            if not self._stages and (shell := self._shell()):
                self._stages = [thing for name in self._WINDOWS_OF_PROGRAMS for thing in below(shell, 4) if thing.get_name() == name]
            windows = [window for stage in self._stages for window in all_children(stage)]
            for window in windows:
                window.clear_cache_single()
            shown = [Place(window.path, size(window), corner(window)) for window in windows
                     if window.get_name() and window.get_state_set().contains(Atspi.StateType.SHOWING)]
        except GLib.Error:
            windows = []
        if not windows:     # the wallpaper is always there: the shell did not answer
            self._stages = ()
            return None
        if self._own is None:
            return shown
        ours = self._own.boxes()
        return [replace(window, title=self._own.title) if (window.at, window.size) in ours else window for window in shown]

    def _shell_name_at(self, x, y):
        found = []
        for thing, _ in self._shell_things(Atspi.StateType.VISIBLE):
            name = thing.get_name()
            if name and thing.get_role_name() in self._NAMED_ROLES:
                box = thing.get_extents(Atspi.CoordType.SCREEN)
                if box.x <= x < box.x + box.width and box.y <= y < box.y + box.height:
                    found.append((box.width * box.height, name))
        return min(found)[1] if found else None

    def _front_window(self):
        self._active()
        return self._front.window

    # --- the overview's search --------------------------------------------------------
    def search(self):
        """What a Return in the overview would start now (`asking.Found`), or `None` when it cannot be told."""
        deadline = time.monotonic() + SEARCH_S
        while True:
            try:
                found = self._asker.ask(self._selected_result)
            except GLib.Error:
                return None
            if found != NOTHING_FOUND or time.monotonic() >= deadline:
                return found
            self._closed.wait(LOOKS_APART_S)

    def _selected_result(self):
        """The first result is selected as soon as there is one, and Return in the search field opens it."""
        typing, selected = False, None
        for thing, states in self._shell_things(Atspi.StateType.SHOWING):
            role = thing.get_role_name()
            if role == "text" and states.contains(Atspi.StateType.FOCUSED):
                typing = True
            elif role == "button" and states.contains(Atspi.StateType.SELECTED):
                selected = thing
        if not (typing and selected):
            return NOTHING_FOUND
        labels = tuple(thing.get_name() for thing in below(selected) if thing.get_name())
        # An application shows its name alone. A file, a setting or a calculation shows a second
        # text and stands beside its provider's button; a power entry has no application's name.
        program = _program_called(labels[0]) if len(labels) == 1 else None
        listed = any(thing.get_role_name() == "button" and thing.get_name() for thing in around(selected, 4))
        if program is None or listed:
            return Found(labels, False)
        return Found((*labels, *program), True)

    def _search_has_the_keys(self):
        """In the overview the shell's stage has the keyboard while its search gets what is
        typed; an open menu or dialog of the shell takes it away. `None`: cannot be told."""
        shell = self._shell()
        try:
            for stage in children(shell) if shell else []:
                stage.clear_cache_single()
                if stage.get_state_set().contains(Atspi.StateType.FOCUSED):
                    return True
            taken = any(states.contains(Atspi.StateType.FOCUSED)
                        for _, states in self._shell_things(Atspi.StateType.SHOWING))
            return False if taken else None
        except GLib.Error:
            return None

    @staticmethod
    def _shell():
        return next((program for program in children(Atspi.get_desktop(0)) if program.get_name() == "gnome-shell"), None)

    def _shell_things(self, state):
        """`(thing, its states)` of everything of the shell's own that is in this state."""
        waiting = list(filter(None, [self._shell()]))
        while waiting:
            for thing in children(waiting.pop()):
                states = thing.get_state_set()
                if thing.get_name() not in self._WINDOWS_OF_PROGRAMS and states.contains(state):
                    waiting.append(thing)
                    yield thing, states


def _is(claim, window):
    return claim.title == window.title


def _answers(program):
    """A program that stands still gives -1, mostly without an error (measured)."""
    try:
        return program.get_child_count() >= 0
    except GLib.Error:
        return False


def _pid(program):
    try:
        return f"pid {program.get_process_id()}"
    except GLib.Error:
        return "pid ?"


def _program_called(name):
    """The other names of the installed application shown under this name, or `None`."""
    for program in Gio.AppInfo.get_all():
        if program.should_show() and program.get_display_name() == name:
            return tuple(filter(None, {program.get_name(), program.get_string("Name"), program.get_generic_name()} - {name}))
    return None

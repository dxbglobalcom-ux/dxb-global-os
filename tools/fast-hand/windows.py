"""The real desktop's windows, as accessibility tells of them: which one is in front, the overview and its search. What the
front window shows is `frontwindow.py`'s. Imported only when a real run starts; no unit test reaches it.
"""
from contextlib import suppress
import threading
import time

import gi

gi.require_version("Atspi", "2.0")
from gi.repository import Atspi, Gio, GLib  # noqa: E402

from asker import Asker, Hangs  # noqa: E402
from asking import NOTHING_FOUND, Found  # noqa: E402
from front import Claim, Front, Place  # noqa: E402
from frontwindow import FrontWindow  # noqa: E402
from tree import all_children, around, below, children, size  # noqa: E402

LOOKS_APART_S = 0.05     # the eye and the window watch refresh at most this often
SEARCH_S = 1             # results arrive one after another: the wait until something is selected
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

    def __init__(self, bus):
        self._bus = bus
        self._front = Front()
        self._stages = ()           # where the shell keeps the windows of programs
        self.now = ((None, None, "", ()), None, None, 0.0)  # front (as `_active`), overview, its search holds the keyboard, when this was true
        self.known = threading.Event()
        self._closed = threading.Event()
        self._asker = Asker(lambda: Atspi.set_timeout(CALL_MS, CALL_MS))
        self.front = FrontWindow(self._asker.ask, self._front_window)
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
        with suppress(Hangs):       # what is known grows old then, and an old look is not trusted
            while not self._closed.wait(LOOKS_APART_S):
                began = time.monotonic()
                overview = self._overview()
                front = self._asker.ask(self._active)
                if self._front.window is None and not overview:
                    # The front changes hands through an instant in which nobody has it.
                    self._closed.wait(LOOKS_APART_S)
                    front = self._asker.ask(self._active)
                searching = self._asker.ask(self._search_has_the_keys) if overview else None
                if overview:
                    front = "", None, "", front[-1]     # the shell has the keyboard, whatever a program says
                self.now = (front, overview, searching, began)
                self.known.set()

    def _overview(self):
        try:
            return self._bus.call_sync(
                "org.gnome.Shell", "/org/gnome/Shell", "org.freedesktop.DBus.Properties", "Get",
                GLib.Variant("(ss)", ("org.gnome.Shell", "OverviewActive")), None, Gio.DBusCallFlags.NONE,
                CALL_MS, None).unpack()[0]
        except GLib.Error:
            return None

    def _active(self):
        """The window in front, by identity, and which of the compositor's windows it is, both `None` when that is not clear; its
        title; the programs that did not answer: such a one is passed over."""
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
        front = self._front.of(claims, silent, self._stack())
        if front is None:
            return None, None, "", tuple(silent)
        title = next((claim.title for claim in claims if claim.name == front.name), "")
        return front.name, self._front.place, title, tuple(silent)

    def _stack(self):
        """The windows the compositor shows on this workspace, from the lowest to the highest, or `None` when it does not say."""
        try:
            if not self._stages and (shell := self._shell()):
                self._stages = [thing for name in self._WINDOWS_OF_PROGRAMS for thing in below(shell, 4) if thing.get_name() == name]
            windows = [window for stage in self._stages for window in all_children(stage)]
            for window in windows:
                window.clear_cache_single()
            shown = [Place(window.path, size(window)) for window in windows
                     if window.get_name() and window.get_state_set().contains(Atspi.StateType.SHOWING)]
        except GLib.Error:
            windows = []
        if not windows:     # the wallpaper is always there: the shell did not answer
            self._stages = ()
            return None
        return shown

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

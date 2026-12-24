"""The real desktop's windows, as accessibility tells of them: which one is in front, what a window that asks
shows, GNOME's file window, the overview and its search. Imported only when a real run starts; no unit test reaches it.
"""
from concurrent.futures import ThreadPoolExecutor
import threading
import time

import gi

gi.require_version("Atspi", "2.0")
from gi.repository import Atspi, Gio, GLib  # noqa: E402

from asking import NOTHING_FOUND, Dialog, Found  # noqa: E402
from document import shown_in  # noqa: E402
from filewindow import FileWindow  # noqa: E402
from front import Claim, Front  # noqa: E402

LOOKS_APART_S = 0.05     # the eye and the window watch refresh at most this often
SEARCH_S = 1             # results arrive one after another: the wait until something is selected
CALL_MS = 500            # a program that does not answer this fast is passed over
READING_S = 0.5          # a window is read for so long at most: a large one is not worth the wait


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
        self.now = ((None, "", ()), None, None, 0.0)    # front (as `_active`), overview, its search holds the keyboard, when this was true
        self.known = threading.Event()
        self._closed = threading.Event()
        self._asker = ThreadPoolExecutor(1, "fast-hand-a11y", initializer=lambda: Atspi.set_timeout(CALL_MS, CALL_MS))
        self._thread = threading.Thread(target=self._watch, name="fast-hand-windows", daemon=True)
        self._thread.start()

    def close(self):
        self._closed.set()
        self._thread.join()
        self._asker.shutdown()

    def name_at(self, x, y):
        """The name of the shell's own thing at a screen point (top bar, dock, overview), or `None`."""
        return self._told(self._shell_name_at, x, y)

    def _told(self, question, *about):
        try:
            return self._asker.submit(question, *about).result()
        except GLib.Error:
            return None

    def _watch(self):
        while not self._closed.wait(LOOKS_APART_S):
            began = time.monotonic()
            overview = self._overview()
            front = self._asker.submit(self._active).result()
            if self._front.window is None and not overview:
                # The front changes hands through an instant in which nobody has it.
                self._closed.wait(LOOKS_APART_S)
                front = self._asker.submit(self._active).result()
            searching = self._asker.submit(self._search_has_the_keys).result() if overview else None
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
        """The window in front, by identity; its title; the programs that did not answer: such a one is passed over."""
        claims, silent = [], []
        for program in _children(Atspi.get_desktop(0)):
            if not _answers(program):
                silent.append(_pid(program))
                continue
            for window in _children(program):
                try:
                    # A program that is just ending has windows without one.
                    if window.get_state_set().contains(Atspi.StateType.ACTIVE) and window.app:
                        claims.append(Claim(
                            name=f"{program.get_name()} {window.app.bus_name}{window.path}", program=_pid(program),
                            title=window.get_name() or "", size=_size(window),
                            dialog=window.get_role_name() in ("dialog", "alert"), window=window))
                except GLib.Error:
                    silent.append(_pid(program))
        front = self._front.of(claims, silent, self._shown)
        title = next((claim.title for claim in claims if claim.name == front.name), "")
        return front.name, title, tuple(silent)

    def _shown(self):
        """The sizes of the windows the compositor shows on this workspace, from the lowest to the highest."""
        try:
            if not self._stages and (shell := self._shell()):
                self._stages = [thing for name in self._WINDOWS_OF_PROGRAMS for thing in _below(shell, 4) if thing.get_name() == name]
            windows = [window for stage in self._stages for window in _children(stage)]
            for window in windows:
                window.clear_cache_single()
            shown = [_size(window) for window in windows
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

    # --- the front window ---------------------------------------------------------------
    # What a program's window holds is known by the program's own ids and roles, never by a
    # place on the screen.
    _WITHOUT_BUTTONS = {"table", "tree table", "tree", "list", "document web", "document frame", "document text",
                        "document spreadsheet", "terminal", "text", "menu bar"}

    def dialog(self):
        """The `asking.Dialog` in the front window, or `None`."""
        return self._told(self._asking_window)

    def document(self):
        """The `document.Document` in the front window, or `None` when it cannot be told."""
        return self._told(self._front_document)

    def file_window(self):
        """The front window when it is GNOME's file window (`filewindow.FileWindow`), or `None`."""
        return self._told(self._read_file_window)

    def edit_name(self):
        """Open the file window's name box, which it closes when the keyboard has gone elsewhere."""
        self._told(self._open_name_box)

    def _front_window(self):
        self._active()
        return self._front.window

    def _shown_in(self, top):
        """`(thing, its states)` of the thing and all that shows in it, but for the insides of lists and texts."""
        deadline, waiting = time.monotonic() + READING_S, [top]
        while waiting and time.monotonic() < deadline:
            thing = waiting.pop()
            states = thing.get_state_set()
            if states.contains(Atspi.StateType.SHOWING):
                yield thing, states
                if thing.get_role_name() not in self._WITHOUT_BUTTONS:
                    waiting.extend(_children(thing))

    def _asking_window(self):
        window = self._front_window()
        asking = window and next((thing for thing, _ in self._shown_in(window)
                                  if thing.get_role_name() in ("alert", "dialog")), None)
        if asking is None:
            return None
        buttons = [(thing.get_name(), states.contains(Atspi.StateType.FOCUSED))
                   for thing, states in self._shown_in(asking) if thing.get_role_name() in ("button", "push button")]
        return Dialog(asking.get_name() or window.get_name(), tuple(name for name, _ in buttons if name),
                      next((name for name, focused in buttons if focused and name), None))

    def _front_document(self):
        window = self._front_window()
        program = window and window.get_application()
        return program and shown_in(program.get_name(), window.get_name() or "")

    def _file_window_parts(self):
        """Its parts by their ids, `(thing, states)` each; empty when the front window is another."""
        window = self._front_window()
        if window is None or window.get_accessible_id() != "NautilusFileChooser":
            return {}
        return {thing.get_accessible_id(): (thing, states) for thing, states in self._shown_in(window)}

    def _read_file_window(self):
        parts = self._file_window_parts()
        if "accept_button" not in parts:
            return None

        def has_the_keys(part):
            return part in parts and parts[part][1].contains(Atspi.StateType.FOCUSED)

        name = None
        if "filename_entry" in parts:
            name = Atspi.Text.get_text(parts["filename_entry"][0], 0, -1)
        elif "filename_label" in parts:
            name = parts["filename_label"][0].get_name()
        path_bar = parts["path_bar"][0] if "path_bar" in parts else None
        return FileWindow(
            saves="filename_widget" in parts, name=name,
            typing="name" if has_the_keys("filename_entry") else "place" if has_the_keys("location_entry") else None,
            places=tuple(thing.get_name() for thing in _below(path_bar) if thing.get_role_name() == "button")
            if path_bar else (),
            ready=parts["accept_button"][1].contains(Atspi.StateType.SENSITIVE))

    def _open_name_box(self):
        part = self._file_window_parts().get("filename_label", (None,))[0]
        while part is not None and part.get_role_name() != "button":
            part = part.get_parent()
        if part is not None:
            part.do_action(0)

    # --- the overview's search --------------------------------------------------------
    def search(self):
        """What a Return in the overview would start now (`asking.Found`), or `None` when it cannot be told."""
        deadline = time.monotonic() + SEARCH_S
        while True:
            try:
                found = self._asker.submit(self._selected_result).result()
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
        labels = tuple(thing.get_name() for thing in _below(selected) if thing.get_name())
        # An application shows its name alone. A file, a setting or a calculation shows a second
        # text and stands beside its provider's button; a power entry has no application's name.
        program = _program_called(labels[0]) if len(labels) == 1 else None
        listed = any(thing.get_role_name() == "button" and thing.get_name() for thing in _around(selected, 4))
        if program is None or listed:
            return Found(labels, False)
        return Found((*labels, *program), True)

    def _search_has_the_keys(self):
        """In the overview the shell's stage has the keyboard while its search gets what is
        typed; an open menu or dialog of the shell takes it away. `None`: cannot be told."""
        shell = self._shell()
        try:
            for stage in _children(shell) if shell else []:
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
        return next((program for program in _children(Atspi.get_desktop(0)) if program.get_name() == "gnome-shell"), None)

    def _shell_things(self, state):
        """`(thing, its states)` of everything of the shell's own that is in this state."""
        waiting = list(filter(None, [self._shell()]))
        while waiting:
            for thing in _children(waiting.pop()):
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


def _children(thing):
    try:
        children = [thing.get_child_at_index(n) for n in range(thing.get_child_count())]
    except GLib.Error:
        return []
    return [child for child in children if child is not None]


def _size(window):
    box = window.get_extents(Atspi.CoordType.WINDOW)
    return box.width, box.height


def _below(thing, levels=None):
    """Everything under it, so many levels deep."""
    if levels != 0:
        for child in _children(thing):
            yield child
            yield from _below(child, levels and levels - 1)


def _around(thing, levels):
    """Everything under the thing's ancestor this many levels up, but for the thing itself."""
    above = thing
    for _ in range(levels):
        above = above.get_parent() or above
    return (other for other in _below(above) if other != thing)


def _program_called(name):
    """The other names of the installed application shown under this name, or `None`."""
    for program in Gio.AppInfo.get_all():
        if program.should_show() and program.get_display_name() == name:
            return tuple(filter(None, {program.get_name(), program.get_string("Name"), program.get_generic_name()} - {name}))
    return None

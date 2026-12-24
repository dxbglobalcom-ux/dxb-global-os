"""The real desktop: this GNOME screen's eye, its windows, its clipboard, and the hand on
its mouse and keyboard. Imported only when a real run starts; no unit test reaches it.

All of it hangs on one `core.Operator`, that is on one remote-desktop session of the
compositor: when the session ends, everything here has let go.
"""
from concurrent.futures import ThreadPoolExecutor
import sys
import threading
import time

sys.path.insert(0, "/opt/dxb-operator")
import core  # noqa: E402
import gi  # noqa: E402

for name, version in (("Atspi", "2.0"), ("Gst", "1.0"), ("GstApp", "1.0")):
    gi.require_version(name, version)
from gi.repository import Atspi, Gio, GLib, Gst, GstApp  # noqa: E402, F401 (GstApp gives the sink its methods)
from PIL import Image  # noqa: E402

from asking import NOTHING_FOUND, Dialog, Found, Named  # noqa: E402
from clipboard import Clipboard  # noqa: E402
from eye import Look  # noqa: E402
from filewindow import FileWindow  # noqa: E402
from hand import Hand  # noqa: E402
from names import written_at  # noqa: E402

LOOKS_APART_S = 0.05     # the eye and the window watch refresh at most this often
FIRST_LOOK_S = 5
QUIET_S = 5              # a still screen sends no picture; after this long the stream is opened again by itself
PULL_S = 0.02            # how soon the stream is opened again when somebody asks for a fresh picture
SEARCH_S = 1             # results arrive one after another: the wait until something is selected
CALL_MS = 500            # a program that does not answer this fast is passed over
READING_S = 0.5          # a window is read for so long at most: a large one is not worth the wait


class Desktop:
    """`eye`, `hand`, `namer`, `search` and `front` for one run; a context manager."""

    def __init__(self, reader, sign=None):
        """`sign`: a `sign.Sign`, for the run's guard."""
        self._reader = reader
        self._op = core.Operator()
        self._windows = Windows(self._op.bus)
        self.eye = ScreenEye(self._op, self._windows)
        self._clipboard = Clipboard(self._op)
        self.hand = Hand(self._op, self._clipboard, self.eye.screen, sign=sign)

    @property
    def front(self):
        return self._windows

    def namer(self, x, y):
        return Named(self._windows.name_at(x, y), written_at(self._reader, self.eye.look().picture, x, y))

    def search(self):
        return self._windows.search()

    def __enter__(self):
        try:
            self.eye.wait()
        except BaseException:
            self.__exit__()
            raise
        return self

    def __exit__(self, *_):
        self.eye.close()
        self._windows.close()
        self._clipboard.close()
        self._op.stop()


class ScreenEye:
    """One stream of the whole screen, kept open; only its newest picture is held."""

    def __init__(self, op, windows):
        Gst.init(None)
        self.screen = (op.width, op.height)
        self._node = op.node
        self._windows = windows
        self._newest = None, 0.0    # a picture, and when it arrived
        self._first = threading.Event()
        self._again = threading.Event()
        self._closed = threading.Event()
        self._thread = threading.Thread(target=self._watch, name="fast-hand-eye", daemon=True)
        self._thread.start()

    def wait(self):
        """Until there is a first picture and the windows are known."""
        if not (self._first.wait(FIRST_LOOK_S) and self._windows.known.wait(FIRST_LOOK_S)):
            raise RuntimeError("the screen gives no picture")

    def look(self):
        """The newest picture with the time it was taken, however long ago: a still screen and
        a dead stream look alike. `restart` tells them apart: it brings a fresh picture."""
        picture, t = self._newest
        (front, title, silent), overview, searching, front_t = self._windows.now
        return Look(picture=picture, t=t, front=front, overview=overview, searching=searching, front_t=front_t,
                    title=title, silent=silent)

    def restart(self):
        """Open the stream again: its first picture is the screen of that moment (0.06 s, measured)."""
        self._again.set()

    def close(self):
        self._closed.set()
        self._thread.join()

    def _watch(self):
        while not self._closed.is_set():
            self._again.clear()
            pipe = Gst.parse_launch(
                f"pipewiresrc path={self._node} ! videoconvert ! video/x-raw,format=BGRx ! "
                "appsink name=sink max-buffers=1 drop=true sync=false")
            pipe.set_state(Gst.State.PLAYING)
            try:
                self._follow(pipe)
            finally:
                pipe.set_state(Gst.State.NULL)

    def _follow(self, pipe):
        """Take the stream's pictures until it breaks, goes quiet, or is to be opened again."""
        sink, trouble = pipe.get_by_name("sink"), pipe.get_bus()
        last = time.monotonic()
        while not (self._closed.is_set() or self._again.is_set()):
            sample = sink.try_pull_sample(int(PULL_S * Gst.SECOND))
            now = time.monotonic()
            if trouble.pop_filtered(Gst.MessageType.ERROR | Gst.MessageType.EOS):
                self._closed.wait(LOOKS_APART_S)
                return
            if sample is not None:
                self._newest = _image(sample), now
                last = now
                self._first.set()
                self._again.wait(LOOKS_APART_S)
            elif now - last >= QUIET_S:
                return


def _image(sample):
    caps, buffer = sample.get_caps().get_structure(0), sample.get_buffer()
    size = caps.get_value("width"), caps.get_value("height")
    whole, memory = buffer.map(Gst.MapFlags.READ)
    if not whole:
        raise RuntimeError("a picture of the screen could not be read")
    try:
        return Image.frombuffer("RGB", size, bytes(memory.data), "raw", "BGRX", memory.size // size[1], 1)
    finally:
        buffer.unmap(memory)


class Windows:
    """Which window is in front, whether the overview is open and holds the keyboard, what its
    search has found, and what the shell's own buttons are called. Accessibility is asked
    from one thread only: it is not made for more."""

    # The shell knows where its own things stand. Of a program's window accessibility knows
    # the elements but not the place on the screen, so nothing inside windows is named.
    _WINDOWS_OF_PROGRAMS = {"Window group", "Top window group"}
    _NAMED_ROLES = {"button", "push button", "toggle button", "menu", "menu item", "check menu item",
                    "radio menu item", "label", "icon", "list item", "text", "entry"}

    def __init__(self, bus):
        self._bus = bus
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
            if not front[0] and not overview:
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

    @staticmethod
    def _active():
        """The windows that say they are active, by identity: a title changes while one types. With their
        titles, and the programs that did not answer: such a one is passed over, active or not."""
        active, silent = [], []
        for program in _children(Atspi.get_desktop(0)):
            if not _answers(program):
                silent.append(_pid(program))
                continue
            for window in _children(program):
                try:
                    if window.get_state_set().contains(Atspi.StateType.ACTIVE):
                        active.append((f"{program.get_name()} {window.app.bus_name}{window.path}", window.get_name() or ""))
                except GLib.Error:
                    silent.append(_pid(program))
        active.sort()
        return " | ".join(front for front, _ in active), " | ".join(title for _, title in active), tuple(silent)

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

    def file_window(self):
        """The front window when it is GNOME's file window (`filewindow.FileWindow`), or `None`."""
        return self._told(self._read_file_window)

    def edit_name(self):
        """Open the file window's name box, which it closes when the keyboard has gone elsewhere."""
        self._told(self._open_name_box)

    @staticmethod
    def _front_window():
        for program in _children(Atspi.get_desktop(0)):
            for window in _children(program):
                try:
                    if window.get_state_set().contains(Atspi.StateType.ACTIVE):
                        return window
                except GLib.Error:
                    continue
        return None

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


def _below(thing):
    for child in _children(thing):
        yield child
        yield from _below(child)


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

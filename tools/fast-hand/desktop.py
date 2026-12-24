"""The real desktop: this GNOME screen's eye, its windows, its clipboard, and the hand on
its mouse and keyboard. Imported only when a real run starts; no unit test reaches it.

All of it hangs on one `core.Operator`, that is on one remote-desktop session of the
compositor: when the session ends, everything here has let go.
"""
from concurrent.futures import ThreadPoolExecutor
import os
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

from asking import Named  # noqa: E402
from eye import Look  # noqa: E402
from hand import Hand  # noqa: E402
from names import written_at  # noqa: E402

LOOKS_APART_S = 0.05     # the eye and the window watch refresh at most this often
FIRST_LOOK_S = 5
QUIET_S = 5              # a still screen sends no picture; after this long the stream is asked again
CALL_MS = 500            # a program that does not answer this fast is passed over


class Desktop:
    """`eye`, `hand` and `namer` for one run; a context manager."""

    def __init__(self, reader):
        self._reader = reader
        self._op = core.Operator()
        self._windows = Windows(self._op.bus)
        self.eye = ScreenEye(self._op, self._windows)
        self._clipboard = Clipboard(self._op)
        self.hand = Hand(self._op, self._clipboard, self.eye.screen)

    def namer(self, x, y):
        return Named(self._windows.name_at(x, y), written_at(self._reader, self.eye.look().picture, x, y))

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
        self._picture = None
        self._t = 0.0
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
        front, overview, t = self._windows.now
        return Look(picture=self._picture, front=front, overview=overview, t=min(self._t, t))

    def restart(self):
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
        arrived = None
        opened = time.monotonic()
        while not (self._closed.is_set() or self._again.is_set()):
            sample = sink.try_pull_sample(int(0.1 * Gst.SECOND))
            now = time.monotonic()
            if trouble.pop_filtered(Gst.MessageType.ERROR | Gst.MessageType.EOS):
                self._closed.wait(LOOKS_APART_S)
                return
            if sample is not None:
                self._picture = _image(sample)
                self._t = arrived = now
                self._first.set()
                self._closed.wait(LOOKS_APART_S)
            elif arrived is not None and now - arrived < QUIET_S:
                self._t = now  # the compositor sends a picture only when something changes
            elif now - (arrived or opened) >= QUIET_S:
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
    """Which window is in front, whether the overview is open, and what the shell's own
    buttons are called. Accessibility is asked from one thread only: it is not made for more."""

    # The shell knows where its own things stand. Of a program's window accessibility knows
    # the elements but not the place on the screen, so nothing inside windows is named.
    _WINDOWS_OF_PROGRAMS = {"Window group", "Top window group"}
    _NAMED_ROLES = {"button", "push button", "toggle button", "menu", "menu item", "check menu item",
                    "radio menu item", "label", "icon", "list item", "text", "entry"}

    def __init__(self, bus):
        self._bus = bus
        self.now = (None, None, 0.0)     # front, overview, when this was true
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
        try:
            return self._asker.submit(self._shell_name_at, x, y).result()
        except GLib.Error:
            return None

    def _watch(self):
        while not self._closed.wait(LOOKS_APART_S):
            began = time.monotonic()
            overview = self._overview()
            front = self._asker.submit(self._active).result()
            if not front and not overview:
                # The front changes hands through an instant in which nobody has it.
                self._closed.wait(LOOKS_APART_S)
                front = self._asker.submit(self._active).result()
            self.now = (front, overview, began)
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
        """The windows that say they are active, by identity: a title changes while one types."""
        active = []
        for program in _children(Atspi.get_desktop(0)):
            for window in _children(program):
                try:
                    if window.get_state_set().contains(Atspi.StateType.ACTIVE):
                        active.append(f"{program.get_name()} {window.app.bus_name}{window.path}")
                except GLib.Error:
                    continue
        return " | ".join(sorted(active))

    def _shell_name_at(self, x, y):
        shell = next((program for program in _children(Atspi.get_desktop(0)) if program.get_name() == "gnome-shell"),
                     None)
        found = []
        waiting = [shell] if shell else []
        while waiting:
            for thing in _children(waiting.pop()):
                name = thing.get_name()
                if name in self._WINDOWS_OF_PROGRAMS or not thing.get_state_set().contains(Atspi.StateType.VISIBLE):
                    continue
                waiting.append(thing)
                if name and thing.get_role_name() in self._NAMED_ROLES:
                    box = thing.get_extents(Atspi.CoordType.SCREEN)
                    if box.x <= x < box.x + box.width and box.y <= y < box.y + box.height:
                        found.append((box.width * box.height, name))
        return min(found)[1] if found else None


def _children(thing):
    try:
        children = [thing.get_child_at_index(n) for n in range(thing.get_child_count())]
    except GLib.Error:
        return []
    return [child for child in children if child is not None]


class Clipboard:
    """The clipboard through the compositor's own remote-desktop session. The usual
    `wl-copy` has to open a window to reach it: that takes the focus from the program being
    typed into, and in the overview it hangs."""

    _INTERFACE = "org.gnome.Mutter.RemoteDesktop.Session"
    _TEXT = ("text/plain;charset=utf-8", "text/plain", "UTF8_STRING")
    _KEPT = (*_TEXT, "text/html", "text/uri-list", "x-special/gnome-copied-files", "image/png")

    def __init__(self, op):
        self._op = op
        self._types = ()         # what the present owner offers
        self._ours = {}          # what we offer: type -> bytes
        self._is_ours = False    # we are the owner ourselves
        self._loop = GLib.MainLoop.new(GLib.MainContext.new(), False)
        listening = threading.Event()
        self._thread = threading.Thread(target=self._serve, args=(listening,), name="fast-hand-clipboard",
                                        daemon=True)
        self._thread.start()
        listening.wait()
        self._call("EnableClipboard", GLib.Variant("(a{sv})", ({},)))

    def save(self):
        """What is on the clipboard now: type -> bytes."""
        if self._is_ours:
            return self._ours
        return {kind: self._read(kind) for kind in self._KEPT if kind in self._types}

    def restore(self, saved):
        self._offer(saved)

    def put_text(self, text):
        self._offer(dict.fromkeys(self._TEXT, text.encode()))

    def put_png(self, data):
        self._offer({"image/png": data})

    def _offer(self, contents):
        self._ours, self._is_ours = contents, True
        options = {"mime-types": GLib.Variant("as", list(contents))} if contents else {}
        self._call("SetSelection", GLib.Variant("(a{sv})", (options,)))

    def close(self):
        self._loop.quit()
        self._thread.join()

    def _serve(self, listening):
        """The signals of the session arrive on this thread."""
        self._loop.get_context().push_thread_default()
        for signal, handler in (("SelectionOwnerChanged", self._on_owner), ("SelectionTransfer", self._on_wanted)):
            self._op.bus.signal_subscribe(None, self._INTERFACE, signal, self._op.sess_path, None,
                                          Gio.DBusSignalFlags.NONE, handler)
        listening.set()
        self._loop.run()

    def _on_owner(self, _bus, _sender, _path, _interface, _signal, parameters):
        options = parameters.unpack()[0]
        self._is_ours = options.get("session-is-owner", False)
        self._types = options.get("mime-types", ((),))[0]

    def _on_wanted(self, _bus, _sender, _path, _interface, _signal, parameters):
        kind, serial = parameters.unpack()
        with os.fdopen(self._descriptor("SelectionWrite", GLib.Variant("(u)", (serial,))), "wb") as out:
            out.write(self._ours.get(kind, b""))
        self._call("SelectionWriteDone", GLib.Variant("(ub)", (serial, True)))

    def _read(self, kind):
        with os.fdopen(self._descriptor("SelectionRead", GLib.Variant("(s)", (kind,))), "rb") as data:
            return data.read()

    def _descriptor(self, method, arguments):
        reply, descriptors = self._op.bus.call_with_unix_fd_list_sync(
            "org.gnome.Mutter.RemoteDesktop", self._op.sess_path, self._INTERFACE, method, arguments, None,
            Gio.DBusCallFlags.NONE, CALL_MS, None, None)
        return descriptors.get(reply.unpack()[0])

    def _call(self, method, arguments):
        self._op.sess.call_sync(method, arguments, Gio.DBusCallFlags.NONE, CALL_MS, None)

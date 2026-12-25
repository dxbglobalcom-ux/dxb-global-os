"""What the probes of the face share on the hidden desktop: keys and mouse, a camera, a ground, one thread for the callbacks."""
import os
from pathlib import Path
import queue
import subprocess
import sys
import threading
import time

sys.dont_write_bytecode = True
assert os.environ.get("WAYLAND_DISPLAY") == "fh-5" and os.environ.get("DISPLAY") != ":0", "only on the hidden desktop"
HERE = Path(__file__).resolve().parent
BASE = Path(os.environ["XDG_RUNTIME_DIR"]).parent
sys.path[:0] = [str(HERE.parents[5] / "tools/fast-hand"), "/opt/dxb-operator"]
import core  # noqa: E402
import gi  # noqa: E402

gi.require_version("Gst", "1.0")
gi.require_version("GstApp", "1.0")
from gi.repository import Gio, GLib, Gst, GstApp  # noqa: E402, F401
from ground import _image  # noqa: E402

Gst.init(None)
CAST = "org.gnome.Mutter.ScreenCast"
SCREEN = (0, 0, 3440, 1440)


class Camera:
    """Every picture the compositor makes of an area. It is opened before our window comes, never on it."""

    def __init__(self, x, y, width, height):
        self.frames = []        # (time.monotonic(), Image), the last ones, 1 GB of them at most
        self._kept = min(900, 10 ** 9 // (width * height * 3))
        bus = self._bus = Gio.bus_get_sync(Gio.BusType.SESSION, None)
        context, node = GLib.MainContext.default(), []
        self._session, = self._call("/org/gnome/Mutter/ScreenCast", CAST, "CreateSession", GLib.Variant("(a{sv})", ({},))).unpack()
        stream, = self._call(self._session, CAST + ".Session", "RecordArea", GLib.Variant("(iiiia{sv})", (
            x, y, width, height, {"cursor-mode": GLib.Variant("u", 0), "is-recording": GLib.Variant("b", True)}))).unpack()
        bus.signal_subscribe(None, CAST + ".Stream", "PipeWireStreamAdded", stream, None, 0, lambda *a: node.append(a[5].unpack()[0]))
        self._call(self._session, CAST + ".Session", "Start")
        while not node:
            context.iteration(True)
        self._pipe = Gst.parse_launch(f"pipewiresrc path={node[0]} use-bufferpool=false ! videoconvert ! video/x-raw,format=BGRx ! "
                                      "appsink name=sink max-buffers=30 sync=false")
        self._pipe.set_state(Gst.State.PLAYING)
        self._closed = threading.Event()
        self._thread = threading.Thread(target=self._watch, daemon=True)
        self._thread.start()
        while not self.frames:
            time.sleep(0.01)

    def _call(self, path, interface, method, arguments=None):
        return self._bus.call_sync(CAST, path, interface, method, arguments, None, 0, -1, None)

    def _watch(self):
        sink = self._pipe.get_by_name("sink")
        while not self._closed.is_set():
            if sample := sink.try_pull_sample(int(5e7)):
                self.frames.append((time.monotonic(), _image(sample)))
                del self.frames[:-self._kept]

    @property
    def now(self):
        return self.frames[-1][1]

    def at(self, moment):
        """What stood there then."""
        return [picture for t, picture in self.frames if t <= moment][-1]

    def close(self):
        self._closed.set()
        self._thread.join()
        self._pipe.set_state(Gst.State.NULL)
        self._call(self._session, CAST + ".Session", "Stop")


class Loop:
    """The caller's one thread."""

    def __init__(self):
        self._calls = queue.Queue()
        self.log = []           # (time.monotonic(), what, ...)

    def deliver(self, call):
        self._calls.put(call)

    def note(self, *what):
        self.log.append((time.monotonic(), *what))

    def run(self, seconds, until=None):
        """Until `until` was noted (then its entry comes back), or so long."""
        end, start = time.monotonic() + seconds, len(self.log)
        while (left := end - time.monotonic()) > 0:
            try:
                self._calls.get(timeout=min(left, 0.02))()
            except queue.Empty:
                pass
            if until and (found := next((e for e in self.log[start:] if e[1] == until), None)):
                return found
        return None


class Ground:
    """A program's window over the whole screen; `None` for the desktop itself with this wallpaper."""

    def __init__(self, picture, log):
        self.log = Path(log)
        self.log.write_text("")
        self._process = subprocess.Popen(["setpriv", "--pdeathsig", "TERM", "python3", "-B", str(HERE / "grounds.py"), "stand", str(picture), str(log)], stderr=subprocess.DEVNULL)
        while "active True" not in self.log.read_text():
            time.sleep(0.05)
        time.sleep(0.6)

    def heard(self, since=0):
        return [(float(t), *rest) for t, *rest in map(str.split, self.log.read_text().splitlines()) if float(t) > since]

    def close(self):
        self._process.terminate()
        self._process.wait()
        time.sleep(0.5)


def take_the_desktop(loop):
    """This process is the box from here on: the face obeys only the one that holds the desktop's lock."""
    import direct
    desktop = direct.Desktop(BASE / "run", BASE / "home", loop, None)
    assert desktop.take(), "somebody has the desktop"
    return desktop


def keyboard():
    """The hidden desktop has no keyboard and no mouse until one is used."""
    op = core.Operator()
    op._ks(core.MODS["shift"], True)
    op._ks(core.MODS["shift"], False)
    time.sleep(0.3)
    return op

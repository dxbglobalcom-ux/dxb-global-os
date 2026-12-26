"""The real desktop: this GNOME screen's eye, its windows (`windows.py`), its clipboard, and the hand on
its mouse and keyboard. Imported only when a real run starts; no unit test reaches it.

All of it hangs on one `core.Operator`, that is on one remote-desktop session of the
compositor: when the session ends, everything here has let go.
"""
import sys
import threading
import time

sys.path.insert(0, "/opt/dxb-operator")
import core  # noqa: E402
import gi  # noqa: E402

for name, version in (("Gst", "1.0"), ("GstApp", "1.0")):
    gi.require_version(name, version)
from gi.repository import Gst, GstApp  # noqa: E402, F401 (GstApp gives the sink its methods)
from PIL import Image  # noqa: E402

from clipboard import Clipboard  # noqa: E402
from eye import Look  # noqa: E402
from glimpse import Glimpse  # noqa: E402
from hand import Hand  # noqa: E402
from names import named_at  # noqa: E402
from opener import Opener  # noqa: E402
from ownwindows import OwnWindows  # noqa: E402
from sign import Sign  # noqa: E402
from windows import LOOKS_APART_S, Windows  # noqa: E402

FIRST_LOOK_S = 5
QUIET_S = 5              # a still screen sends no picture; after this long the stream is opened again by itself
PULL_S = 0.02            # how soon the stream is opened again when somebody asks for a fresh picture


class Desktop:
    """`eye`, `hand`, `namer`, `glimpse` (`glimpse.Glimpse`), `search`, `front` (`frontwindow.FrontWindow`) and `keyboard` (`keyboard.Keyboard`) for one run; a
    context manager."""

    def __init__(self, reader, sign=None, mark=None):
        """`sign`: a `sign.Sign`, for the run's guard. `mark`: in the titles of the windows of the box that has started the run."""
        self._reader = reader
        self._op = core.Operator()
        self._windows = Windows(self._op.bus, OwnWindows(mark) if mark else None)
        self.eye = ScreenEye(self._op, self._windows, sign or Sign())
        self._clipboard = Clipboard(self._op)
        self.opener = Opener()
        self.glimpse = Glimpse(reader)
        self.hand = Hand(self._op, self._clipboard, self.eye.screen, sign=sign)

    @property
    def front(self):
        return self._windows.front

    @property
    def keyboard(self):
        return self._windows.keyboard

    def namer(self, x, y):
        return named_at(self._reader, self.eye.look().picture, x, y, self._windows.name_at(x, y))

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
        self.glimpse.close()
        self._op.stop()


class ScreenEye:
    """One stream of the whole screen, kept open; only its newest picture is held."""

    def __init__(self, op, windows, sign):
        """`sign`: a `sign.Sign`: opening or closing a stream that does not answer can stand for 90 s (measured)."""
        Gst.init(None)
        self.screen = (op.width, op.height)
        self._node = op.node
        self._windows = windows
        self._sign = sign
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
        windows, overview, searching, front_t = self._windows.now
        return Look(picture=picture, t=t, overview=overview, searching=searching, front_t=front_t, **windows)

    def restart(self):
        """Open the stream again: its first picture is the screen of that moment (0.06 s, measured)."""
        self._again.set()

    def close(self):
        self._closed.set()
        self._thread.join()

    def _watch(self):
        try:
            while not self._closed.is_set():
                self._watch_one_stream()
        finally:
            self._sign.eye_closed()

    def _watch_one_stream(self):
        self._sign.seeing()
        self._again.clear()
        # Each picture is copied out of the stream's own buffers: letting go of such a buffer here, while the source
        # throws one away that has no picture, locks both up for good (`hidden-desktop/freeze-probe`).
        pipe = Gst.parse_launch(
            f"pipewiresrc path={self._node} use-bufferpool=false ! videoconvert ! video/x-raw,format=BGRx ! "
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
            self._sign.seeing()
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

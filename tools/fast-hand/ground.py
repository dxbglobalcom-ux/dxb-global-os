"""What the screen shows at a place, once: the ground that the face's glass stands on.

One picture is taken before a window of ours is shown, never a stream of one: a stream of our own window made the compositor
crash (measured).
"""
from io import BytesIO
import time

import gi

for name, version in (("Gst", "1.0"), ("GstApp", "1.0")):
    gi.require_version(name, version)
from gi.repository import Gio, GLib, Gst, GstApp  # noqa: E402, F401 (GstApp gives the sink its methods)
import numpy  # noqa: E402
from PIL import Image  # noqa: E402

CAST = "org.gnome.Mutter.ScreenCast"
WITHIN_S = 0.6          # a picture takes 0.06 to 0.1 s (measured); past this the glass does without
APART = 40              # so far from the bar's own colour a pixel belongs to something that stands there


def picture_of(x, y, width, height):
    """The `Image` of this part of the screen, or `None` when the desktop gives none in time. It runs in a thread of its own."""
    context = GLib.MainContext()
    context.push_thread_default()
    try:
        return _taken(context, x, y, width, height)
    except GLib.Error:
        return None
    finally:
        context.pop_thread_default()


def _taken(context, x, y, width, height):
    deadline = time.monotonic() + WITHIN_S
    bus = Gio.bus_get_sync(Gio.BusType.SESSION, None)

    def call(path, interface, method, arguments=None):
        return bus.call_sync(CAST, path, interface, method, arguments, None, Gio.DBusCallFlags.NONE, int(WITHIN_S * 1000), None)

    session, = call("/org/gnome/Mutter/ScreenCast", CAST, "CreateSession", GLib.Variant("(a{sv})", ({},))).unpack()
    node, pipe = [], None
    try:
        # "is-recording": without it the shell puts its orange "screen is shared" sign into the top bar for 5 s.
        stream, = call(session, CAST + ".Session", "RecordArea", GLib.Variant("(iiiia{sv})", (
            x, y, width, height, {"cursor-mode": GLib.Variant("u", 0), "is-recording": GLib.Variant("b", True)}))).unpack()
        told = bus.signal_subscribe(None, CAST + ".Stream", "PipeWireStreamAdded", stream, None, 0,
                                    lambda *signal: node.append(signal[5].unpack()[0]))
        call(session, CAST + ".Session", "Start")
        while not node and time.monotonic() < deadline:
            if not context.iteration(False):
                time.sleep(0.002)
        bus.signal_unsubscribe(told)
        if not node:
            return None
        pipe = Gst.parse_launch(f"pipewiresrc path={node[0]} use-bufferpool=false num-buffers=1 ! videoconvert ! "
                                "video/x-raw,format=BGRx ! appsink name=sink max-buffers=1 sync=false")
        pipe.set_state(Gst.State.PLAYING)
        sample = pipe.get_by_name("sink").try_pull_sample(max(1, int((deadline - time.monotonic()) * Gst.SECOND)))
        return sample and _image(sample)
    finally:
        if pipe:
            pipe.set_state(Gst.State.NULL)
        call(session, CAST + ".Session", "Stop")


def _image(sample):
    caps, buffer = sample.get_caps().get_structure(0), sample.get_buffer()
    size = caps.get_value("width"), caps.get_value("height")
    whole, memory = buffer.map(Gst.MapFlags.READ)
    if not whole:
        return None
    try:
        return Image.frombuffer("RGB", size, bytes(memory.data), "raw", "BGRX", memory.size // size[1], 1)
    finally:
        buffer.unmap(memory)


def jpeg(picture):
    out = BytesIO()
    picture.save(out, "JPEG", quality=92)
    return out.getvalue()


def free_place(bar, width, left, right):
    """How far from the bar's right end something `width` wide ends when it covers nothing that stands there: the rightmost
    place with so many free pixels beside it, or `None` when there is none (a program fills the whole screen)."""
    pixels = numpy.asarray(bar.convert("RGB")).astype(int)
    empty = numpy.median(pixels.reshape(-1, 3), axis=0)
    taken = (abs(pixels - empty).max(axis=2) > APART).any(axis=0)[::-1]     # from the right end on
    free = 0
    for column, busy in enumerate(taken):
        free = 0 if busy else free + 1
        if free == left + width + right:
            return column + 1 - free + right
    return None

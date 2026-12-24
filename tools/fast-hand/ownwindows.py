"""Where the windows of the user's box stand, asked from the X server: the shell calls every such window "X11 window" and nothing
else (measured), so only their own title tells them. Used by a direct run alone; no unit test reaches it."""
import ctypes
from ctypes import POINTER, byref, c_char_p, c_int, c_uint, c_ulong, c_void_p

from veil import TITLE

_ERRORS = ctypes.CFUNCTYPE(c_int, c_void_p, c_void_p)
_GONE = ctypes.CFUNCTYPE(None, c_void_p, c_void_p)


class OwnWindows:
    """The boxes of the windows with this run's mark; none when there is no X server, or it has gone."""

    def __init__(self, mark):
        self.title = TITLE + mark
        self._x = x = ctypes.CDLL("libX11.so.6")
        x.XOpenDisplay.restype = c_void_p
        x.XDefaultRootWindow.argtypes, x.XDefaultRootWindow.restype = [c_void_p], c_ulong
        x.XQueryTree.argtypes = [c_void_p, c_ulong, POINTER(c_ulong), POINTER(c_ulong), POINTER(POINTER(c_ulong)), POINTER(c_uint)]
        x.XFetchName.argtypes = [c_void_p, c_ulong, POINTER(c_char_p)]
        x.XGetGeometry.argtypes = [c_void_p, c_ulong, POINTER(c_ulong), *[POINTER(c_int)] * 2, *[POINTER(c_uint)] * 4]
        x.XFree.argtypes = [c_void_p]
        x.XSetIOErrorExitHandler.argtypes = [c_void_p, _GONE, c_void_p]
        # A window may go while it is asked: Xlib would end the whole program for it, and for a server that has gone too.
        self._handlers = _ERRORS(lambda display, event: 0), _GONE(self._went_away)
        x.XSetErrorHandler(self._handlers[0])
        self._display = x.XOpenDisplay(None)
        if self._display:
            x.XSetIOErrorExitHandler(self._display, self._handlers[1], None)

    def boxes(self):
        """`((x, y), (width, height))` of each."""
        return [found for window in self._windows() if self._is_ours(window) and (found := self._geometry(window))]

    def _went_away(self, display, data):
        self._display = None

    def _windows(self):
        if not self._display:
            return []
        root, parent, children, count = c_ulong(), c_ulong(), POINTER(c_ulong)(), c_uint()
        if not self._x.XQueryTree(self._display, self._x.XDefaultRootWindow(self._display), byref(root), byref(parent),
                                  byref(children), byref(count)):
            return []
        found = children[:count.value]
        if children:
            self._x.XFree(children)
        return found

    def _is_ours(self, window):
        name = c_char_p()
        if not self._display or not self._x.XFetchName(self._display, window, byref(name)):
            return False
        ours = name.value == self.title.encode()
        self._x.XFree(name)
        return ours

    def _geometry(self, window):
        root, x, y, (width, height, border, depth) = c_ulong(), c_int(), c_int(), (c_uint() for _ in range(4))
        if not self._display or not self._x.XGetGeometry(self._display, window, byref(root), byref(x), byref(y), byref(width),
                                                         byref(height), byref(border), byref(depth)):
            return None
        return (x.value, y.value), (width.value, height.value)

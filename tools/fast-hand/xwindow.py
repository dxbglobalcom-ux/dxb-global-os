"""What the X server knows of the window that has the keyboard: whose it is, and whether it belongs to another one. The desktop draws the
frame of an X11 program's window itself, and accessibility tells of that frame alone, under the name of the frame's drawer (measured)."""
import ctypes
from ctypes import POINTER, Structure, byref, c_char_p, c_int, c_long, c_ulong, c_void_p

FRAMES = "mutter-x11-frames"


def whose(program, x):
    """`(program, whether its window belongs to another one)` of the window in front. `program`: as accessibility calls it; `x`: an
    `XWindow`."""
    return program == FRAMES and x.in_front() or (program, False)


class _Class(Structure):
    _fields_ = [("name", c_void_p), ("cls", c_void_p)]


class XWindow:
    def __init__(self):
        self._x = x = ctypes.CDLL("libX11.so.6")
        x.XOpenDisplay.restype = c_void_p
        x.XDefaultRootWindow.argtypes, x.XDefaultRootWindow.restype = [c_void_p], c_ulong
        x.XInternAtom.argtypes, x.XInternAtom.restype = [c_void_p, c_char_p, c_int], c_ulong
        x.XGetWindowProperty.argtypes = [c_void_p, c_ulong, c_ulong, c_long, c_long, c_int, c_ulong, POINTER(c_ulong), POINTER(c_int),
                                         POINTER(c_ulong), POINTER(c_ulong), POINTER(c_void_p)]
        x.XGetClassHint.argtypes = [c_void_p, c_ulong, POINTER(_Class)]
        x.XGetTransientForHint.argtypes = [c_void_p, c_ulong, POINTER(c_ulong)]
        x.XFree.argtypes = [c_void_p]
        self._errors = ctypes.CFUNCTYPE(c_int, c_void_p, c_void_p)(lambda display, event: 0)
        x.XSetErrorHandler(self._errors)
        self._display = x.XOpenDisplay(None)
        self._active = self._display and x.XInternAtom(self._display, b"_NET_ACTIVE_WINDOW", 0)

    def in_front(self):
        """`(the class of its program, whether it belongs to another window)`, or `None`: the X server does not tell."""
        if not self._display:
            return None
        kind, form, count, after, data = c_ulong(), c_int(), c_ulong(), c_ulong(), c_void_p()
        root = self._x.XDefaultRootWindow(self._display)
        failed = self._x.XGetWindowProperty(self._display, root, self._active, 0, 1, 0, 0, byref(kind), byref(form), byref(count), byref(after),
                                            byref(data))
        if failed or not count.value:
            return None
        window = ctypes.cast(data, POINTER(c_ulong))[0]
        self._x.XFree(data)
        hint, owner = _Class(), c_ulong()
        if not window or not self._x.XGetClassHint(self._display, window, byref(hint)):
            return None
        name = ctypes.cast(hint.cls, c_char_p).value.decode("utf-8", "replace") if hint.cls else ""
        for part in (hint.name, hint.cls):
            if part:
                self._x.XFree(part)
        return name and (name, bool(self._x.XGetTransientForHint(self._display, window, byref(owner)) and owner.value))

"""What the X server knows of the window that has the keyboard: whose it is, and whether it belongs to another one. The desktop draws the
frame of an X11 program's window itself, and accessibility tells of that frame alone, under the name of the frame's drawer (measured)."""
import ctypes
from ctypes import POINTER, Structure, byref, c_char_p, c_int, c_long, c_ulong, c_void_p

FRAMES = "mutter-x11-frames"
XA_STRING, XA_WINDOW = 31, 33       # the types of a plain text and of a window's number, as Xatom.h has them
NUMBER, LETTER = 32, 8      # the forms of what a property holds, in bits
TITLE_AT_MOST = 1024    # words of a title


def whose(program, x, title=None):
    """`(program, whose window it belongs to)` of the window in front, by the X server's number; false: to none. `program`, `title`: as
    accessibility calls them; `x`: an `XWindow`. When there is a doubt that both speak of the same window, `program` stays as it is."""
    if program != FRAMES:
        return program, False
    return (x.in_front() if title is None else x.in_front(title)) or (program, False)


class _Class(Structure):
    _fields_ = [("name", c_void_p), ("cls", c_void_p)]


class XWindow:
    def __init__(self):
        self.id = None      # of the window it has told of last
        self._x = x = ctypes.CDLL("libX11.so.6")
        x.XOpenDisplay.restype = c_void_p
        x.XDefaultRootWindow.argtypes, x.XDefaultRootWindow.restype = [c_void_p], c_ulong
        x.XInternAtom.argtypes, x.XInternAtom.restype = [c_void_p, c_char_p, c_int], c_ulong
        x.XGetWindowProperty.argtypes = [c_void_p, c_ulong, c_ulong, c_long, c_long, c_int, c_ulong, POINTER(c_ulong), POINTER(c_int),
                                         POINTER(c_ulong), POINTER(c_ulong), POINTER(c_void_p)]
        x.XGetClassHint.argtypes = [c_void_p, c_ulong, POINTER(_Class)]
        x.XFree.argtypes = [c_void_p]
        self._errors = ctypes.CFUNCTYPE(c_int, c_void_p, c_void_p)(lambda display, event: 0)
        x.XSetErrorHandler(self._errors)
        self._display = x.XOpenDisplay(None)
        self._active, self._name, self._old_name, self._text, self._owner = (
            self._display and x.XInternAtom(self._display, name, 0)
            for name in (b"_NET_ACTIVE_WINDOW", b"_NET_WM_NAME", b"WM_NAME", b"UTF8_STRING", b"WM_TRANSIENT_FOR"))

    def in_front(self, title=None):
        """`(the class of its program, the window it belongs to or 0)`, or `None`: the X server does not tell. `title`: that of the window
        which is meant; another one is not told of."""
        window = self._display and self._window(self._x.XDefaultRootWindow(self._display), self._active)
        if not window or title is not None and self._title(window) != title:
            return None
        name = self._class_of(window)
        self.id = window
        return (name, self._window(window, self._owner)) if name else None

    def _title(self, window):
        name = self._property(window, self._name, self._text, LETTER, TITLE_AT_MOST)
        return name.decode("utf-8", "replace") if name else self._property(window, self._old_name, XA_STRING, LETTER, TITLE_AT_MOST).decode("latin-1")

    def _class_of(self, window):
        hint = _Class()
        if not self._x.XGetClassHint(self._display, window, byref(hint)):
            return ""
        name = ctypes.cast(hint.cls, c_char_p).value.decode("utf-8", "replace") if hint.cls else ""
        for part in (hint.name, hint.cls):
            if part:
                self._x.XFree(part)
        return name

    def _window(self, of, name):
        """The one window this property of a window names, 0: none."""
        found = self._property(of, name, XA_WINDOW, NUMBER, 1)
        return ctypes.cast(found, POINTER(c_ulong))[0] if found else 0

    def _property(self, of, name, kind, form, words):
        """The bytes of this property when it has this type and form, else `b""`. What stands there anybody can write: nothing of it is taken
        for anything else than it says it is."""
        its_kind, its_form, count, after, data = c_ulong(), c_int(), c_ulong(), c_ulong(), c_void_p()
        failed = self._x.XGetWindowProperty(self._display, of, name, 0, words, 0, kind, byref(its_kind), byref(its_form), byref(count), byref(after),
                                            byref(data))
        if failed or not data:
            return b""
        try:
            # The library hands a number of 32 bits over in a C long.
            size = ctypes.sizeof(c_long) if form == NUMBER else 1
            return ctypes.string_at(data, count.value * size) if (its_kind.value, its_form.value) == (kind, form) else b""
        finally:
            self._x.XFree(data)

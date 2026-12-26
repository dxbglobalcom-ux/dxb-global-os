"""The words at a point, read between two presses: by the same reading program as `names.Reader`, out of its library and in this process, so
that it does not have to begin anew each time (measured: 0.02 s, where a program of its own needs 0.14). Its data is loaded once, beside
the run's beginning. Imported only when a real run starts.
"""
import ctypes
from ctypes import c_char_p, c_int, c_void_p
from ctypes.util import find_library
import queue
import threading

from PIL import Image

from names import BOX, Unread, cut, named_at

NEWEST_METHOD, A_BLOCK = 1, 6       # `--oem 1`, `--psm 6`, as `names.Reader` asks for them
AROUND = (200, 40)      # pixels around the point: less than `names.BOX`, which is still what a button is read in (measured: a third faster)
SIDE_BY_SIDE = 2        # readings: a button is read alone, and with what stands around it


class Glimpse:
    """Called with a picture and a point; the `asking.Named` of the place, as `names.named_at` gives it."""

    def __init__(self, reader):
        """`reader`: the `names.Reader` whose data it uses, and which is asked itself where the library cannot be had."""
        self._reader = reader
        self._library = None
        self._readers = queue.SimpleQueue()     # those of the library that are at rest: each reads one thing at a time
        self._loaded = 0
        self._loading = threading.Thread(target=self._load, name="fast-hand-glimpse", daemon=True)
        self._loading.start()

    def __call__(self, picture, x, y):
        self._loading.join()
        return named_at(self._read if self._loaded else self._reader, picture, x, y)

    def close(self):
        self._loading.join()
        for _ in range(self._loaded):
            self._library.TessBaseAPIDelete(self._readers.get())
        self._loaded = 0

    def _load(self):
        if (path := find_library("tesseract")) is None or (data := self._reader.data) is None:
            return
        self._library = library = ctypes.CDLL(path)
        library.TessBaseAPICreate.restype = library.TessBaseAPIGetUTF8Text.restype = c_void_p
        library.TessBaseAPIInit2.argtypes = [c_void_p, c_char_p, c_char_p, c_int]
        library.TessBaseAPISetVariable.argtypes = [c_void_p, c_char_p, c_char_p]
        library.TessBaseAPISetPageSegMode.argtypes = [c_void_p, c_int]
        library.TessBaseAPISetImage.argtypes = [c_void_p, c_char_p, c_int, c_int, c_int, c_int]
        for name in ("TessBaseAPIGetUTF8Text", "TessDeleteText", "TessBaseAPIDelete"):
            getattr(library, name).argtypes = [c_void_p]
        for _ in range(SIDE_BY_SIDE):
            reader = library.TessBaseAPICreate()
            if library.TessBaseAPIInit2(reader, *(part.encode() for part in data), NEWEST_METHOD):
                library.TessBaseAPIDelete(reader)
                return
            library.TessBaseAPISetVariable(reader, b"debug_file", b"/dev/null")
            library.TessBaseAPISetPageSegMode(reader, A_BLOCK)
            self._readers.put(reader)
            self._loaded += 1

    def _read(self, picture, x, y, enlarged=1):
        """As `names.Reader`."""
        around = cut(picture, x, y, BOX if picture.size == BOX else AROUND)[0].convert("L")
        around = around.resize((around.width * enlarged, around.height * enlarged), Image.Resampling.LANCZOS)
        reader = self._readers.get()
        try:
            self._library.TessBaseAPISetImage(reader, around.tobytes(), around.width, around.height, 1, around.width)
            text = self._library.TessBaseAPIGetUTF8Text(reader)
            if not text:
                raise Unread
            try:
                return " ".join(ctypes.string_at(text).decode("utf-8", "replace").split()) or None
            finally:
                self._library.TessDeleteText(text)
        finally:
            self._readers.put(reader)

"""The fast hand's face: a process of its own that stays, and shows and hides the windows of `face/` when `face.py` asks for them.

    facewindows.py          `face.py` starts it at the first call; once per desktop
    facewindows.py end      ends the one that runs

It decides nothing: what he does goes to the caller as it came, and a window goes when the caller says so.

Two windows: `front` has the keyboard (the box, the question), `aside` lets every click through and never has it (the sign, the
closing line). Both are X11 windows with a web page in them that the card draws. The page is Qt's WebEngine: WebKit draws it on
the processor here (62 % of a core for the box, measured, and without its perspective), this one on the card.

Without an X server the front window is an ordinary Wayland window, there is no sign, and the closing line is a notification.
"""
from concurrent.futures import ThreadPoolExecutor
import ctypes
import json
import os
from pathlib import Path
import resource
import signal
import socket
import subprocess
import sys

os.environ["QT_QPA_PLATFORM"] = "xcb"       # a Wayland window can neither choose its place nor stay out of the front
os.environ.setdefault("QTWEBENGINE_CHROMIUM_FLAGS", "--disable-logging")
os.environ.setdefault("__GL_YIELD", "USLEEP")   # NVIDIA's driver sleeps between two pictures, else it counts through them
from PyQt6 import sip  # noqa: E402
from PyQt6.QtCore import QObject, QRect, QTimer, QUrl, pyqtSignal  # noqa: E402
from PyQt6.QtGui import QGuiApplication  # noqa: E402
from PyQt6.QtNetwork import QLocalServer  # noqa: E402

from face import SOCKET, WINDOWS  # noqa: E402
import ground  # noqa: E402
import peers  # noqa: E402
from pane import Pane, end_process  # noqa: E402

PAGES = Path(__file__).resolve().parent / "face"

GONE_MS = 1000              # so long the window with the keyboard may take to be off the screen


def address():
    return os.path.join(os.environ["XDG_RUNTIME_DIR"], SOCKET)


class _Face(QObject):
    """What one caller shows on both windows: the box that has the desktop, and nobody else. With it all goes that it showed, but for a
    closing line, which stands its time."""

    def __init__(self, panes, server):
        super().__init__()
        self._front, self._aside = panes
        self._server = server
        self._caller = None
        self._sign = None           # what the sign is to show while the hand works
        self._clear = None          # the part of the screen that is to be free of it
        self._going = None          # the order whose window somebody waits to see gone,
        self._goes = None           # and the number under which that is told
        self._late = QTimer(singleShot=True, interval=GONE_MS, timeout=lambda: self._gone(False))
        self._look = QTimer(interval=5, timeout=self._look_whether_it_has_gone)
        self._front.told.connect(lambda what: self._tell(**what))
        self._aside.placed.connect(self._settle_the_sign)
        server.newConnection.connect(self._called)
        self._verbs = {"mark": self._mark, "ask": self._ask, "question": self._front.show, "gone": self._go,
                       "working": self._work, "clear": self._keep_clear, "closing": self._close,
                       **dict.fromkeys(("add", "say", "level", "brains", "stand"), self._tell_the_page)}

    # --- the caller ----------------------------------------------------------------
    def _called(self):
        caller = self._server.nextPendingConnection()
        if not peers.is_the_box(int(caller.socketDescriptor())):
            caller.abort()
            return
        self._left_alone()
        self._caller = caller
        caller.readyRead.connect(lambda: self._read(caller))
        caller.disconnected.connect(lambda: self._hung_up(caller))
        self._read(caller)

    def _hung_up(self, caller):
        if caller is self._caller:
            self._read(caller)      # its last words
            self._left_alone()

    def _left_alone(self):
        if self._caller:
            self._caller.abort()
        self._caller = self._sign = self._clear = None
        self._stop_waiting()
        self._front.leave()
        self._settle_the_sign()
        self._aside.forget_place()

    def _read(self, caller):
        while caller is self._caller and caller.canReadLine():
            request = json.loads(bytes(caller.readLine()))
            self._verbs[request["moment"]](request)

    def _tell(self, **said):
        if self._caller:
            self._caller.write(json.dumps(said).encode() + b"\n")
            self._caller.flush()

    # --- what it asks for ------------------------------------------------------------
    def _mark(self, order):
        self._front.mark(order["mark"])
        self._aside.mark(order["mark"])

    def _ask(self, order):
        if self._aside.moment == "closing":
            self._aside.leave()
        self._front.show(order)

    def _work(self, order):
        self._sign = order if order["on"] else None
        self._settle_the_sign()

    def _keep_clear(self, order):
        self._clear = order["box"] and QRect(*order["box"][:2], order["box"][2] - order["box"][0], order["box"][3] - order["box"][1])
        self._settle_the_sign()

    def _close(self, order):
        self._sign = self._clear = None
        self._aside.show(order)

    def _settle_the_sign(self):
        """It stands while the hand works, but not where the hand has to see or to click."""
        stands = self._aside.moment == "working"
        in_the_way = self._clear and self._aside.place and self._aside.place.intersects(self._clear)
        if self._sign and not in_the_way:
            if not stands:
                self._aside.show(self._sign)
        elif stands:
            self._aside.leave()

    def _tell_the_page(self, order):
        self._front.more(order.pop("moment"), **order)

    # --- the way out of what has the keyboard ----------------------------------------------
    def _go(self, order):
        self._going, self._goes = self._front.order or {}, order["n"]
        self._front.leave()
        self._late.start()
        self._look.start()

    def _look_whether_it_has_gone(self):
        """The compositor has taken the window off when it says that another one is in front."""
        if self._front.order is not self._going and (self._front.order or not self._front.in_front()):
            self._gone(True)

    def _gone(self, there):
        self._stop_waiting()
        self._tell(gone=there, n=self._goes)

    def _stop_waiting(self):
        self._late.stop()
        self._look.stop()


class _X:
    """What Qt does not say to the X server."""

    def __init__(self):
        x = self._x = ctypes.CDLL("libX11.so.6")
        x.XOpenDisplay.restype = ctypes.c_void_p
        x.XInternAtom.restype = x.XDefaultRootWindow.restype = ctypes.c_ulong
        x.XInternAtom.argtypes = ctypes.c_void_p, ctypes.c_char_p, ctypes.c_int
        x.XDefaultRootWindow.argtypes = x.XFree.argtypes = (ctypes.c_void_p,)
        x.XFlush.argtypes = (ctypes.c_void_p,)
        x.XQueryKeymap.argtypes = ctypes.c_void_p, ctypes.c_char_p
        x.XChangeProperty.argtypes = [ctypes.c_void_p] + [ctypes.c_ulong] * 3 + [ctypes.c_int] * 2 + [ctypes.c_char_p, ctypes.c_int]
        x.XGetWindowProperty.argtypes = [ctypes.c_void_p, ctypes.c_ulong, ctypes.c_ulong, ctypes.c_long, ctypes.c_long, ctypes.c_int,
                                         ctypes.c_ulong] + [ctypes.c_void_p] * 5
        self._display = x.XOpenDisplay(None)
        self._root = x.XDefaultRootWindow(self._display)
        self._active, self._now, self._string = (x.XInternAtom(self._display, name, 0) for name in (
            b"_NET_ACTIVE_WINDOW", b"_DXB_NOW", b"STRING"))

    def touch(self, window):
        """Change something about it: its owner hears of it, with the server's time."""
        self._x.XChangeProperty(self._display, int(window.winId()), self._now, self._string, 8, 0, b"", 0)
        self._x.XFlush(self._display)

    def keys_down(self):
        """The keys that are down now, by their codes; the server hears them all from the compositor when a window of its own gets the
        keyboard, a modifier too, of which no window is told (measured)."""
        bits = ctypes.create_string_buffer(32)
        self._x.XQueryKeymap(self._display, bits)
        return frozenset(8 * n + bit for n, byte in enumerate(bits.raw) for bit in range(8) if byte >> bit & 1)

    def in_front(self, window):
        """Whether the compositor has it in front. Qt itself says so also when the compositor has refused it (measured)."""
        kind, count, rest, data = ctypes.c_ulong(), ctypes.c_ulong(), ctypes.c_ulong(), ctypes.POINTER(ctypes.c_ulong)()
        shape = ctypes.c_int()
        self._x.XGetWindowProperty(self._display, self._root, self._active, 0, 1, 0, 0, *map(ctypes.byref, (
            kind, shape, count, rest, data)))
        front = data[0] if count.value else 0
        if data:
            self._x.XFree(data)
        return front == int(window.winId())


class _NoX:
    """In its place on a desktop without an X server."""

    def touch(self, window):
        pass

    def keys_down(self):
        return frozenset()

    def in_front(self, window):
        return window.isActive()


class _Notices(QObject):
    """In the place of the pane that never has the keyboard, where no window can stay out of the front: no sign, and the closing
    line is the desktop's own notification."""

    placed = pyqtSignal()
    order = place = moment = None
    up = True

    def show(self, order):
        if order["moment"] == "closing":
            subprocess.Popen(["notify-send", "--app-name=DxB", "--expire-time=" + str(order["seconds"] * 1000), order["text"]])

    def leave(self):
        pass

    forget_place = leave

    def mark(self, mark):
        pass


def _x_answers():
    x = ctypes.CDLL("libX11.so.6")
    x.XOpenDisplay.restype = ctypes.c_void_p
    display = x.XOpenDisplay(None)
    if display:
        x.XCloseDisplay(ctypes.c_void_p(display))
    return bool(display)


def _web_windows():
    """The windows of windows.qml. Python has no binding for Qt's QML and web modules on this machine, so their three C++ calls
    go through ctypes; Qt keeps these names for all of Qt 6."""
    qml = ctypes.CDLL("libQt6Qml.so.6", mode=ctypes.RTLD_GLOBAL)
    engine = ctypes.create_string_buffer(256)
    qml._ZN21QQmlApplicationEngineC1EP7QObject(engine, None)
    where = QUrl.fromLocalFile(str(PAGES / "windows.qml"))
    qml._ZN21QQmlApplicationEngine4loadERK4QUrl(engine, ctypes.c_void_p(sip.unwrapinstance(where)))
    windows = {window.objectName(): window for window in QGuiApplication.allWindows()}
    return engine, [windows["front"], windows["aside"]]


def serve():
    # Exactly 1: with it the machine's crash reporter leaves us alone, whose window would come up on his screen.
    resource.setrlimit(resource.RLIMIT_CORE, (1, 1))
    sys.excepthook = lambda *trouble: (sys.__excepthook__(*trouble), end_process("the face broke"))
    ctypes.CDLL("libQt6WebEngineQuick.so.6", mode=ctypes.RTLD_GLOBAL)._ZN16QtWebEngineQuick10initializeEv()
    has_x = _x_answers()
    if not has_x:
        os.environ["QT_QPA_PLATFORM"] = "wayland"
    app = QGuiApplication(["dxb-fast-hand"])
    app.setQuitOnLastWindowClosed(False)
    ground.Gst.init(None)
    grounds = ThreadPoolExecutor(1)
    engine, windows = _web_windows()
    x = _X() if has_x else _NoX()
    front, aside = windows
    panes = [Pane(front, app.primaryScreen(), grounds, x), Pane(aside, app.primaryScreen(), grounds, x) if has_x else _Notices()]
    server = QLocalServer()
    server.setSocketOptions(QLocalServer.SocketOption.UserAccessOption)
    face = _Face(panes, server)

    def open_the_door():
        """Who can call it finds both pages ready."""
        if all(pane.up for pane in panes):
            waiting.stop()
            if _the_other():
                end_process("the face is there already")
            QLocalServer.removeServer(address())    # what a broken one has left
            if not server.listen(address()):
                end_process(server.errorString())
    waiting = QTimer(interval=10, timeout=open_the_door)
    waiting.start()
    app.exec()
    del face, engine


def _the_other():
    """The process that has the windows already, or `None`. Another program at our door is not it."""
    with socket.socket(socket.AF_UNIX) as link:
        return peers.process_at(link) if link.connect_ex(address()) == 0 and peers.is_program(link, WINDOWS) else None


def end():
    if process := _the_other():
        os.kill(process, signal.SIGTERM)


if __name__ == "__main__":
    end() if sys.argv[1:] == ["end"] else serve()

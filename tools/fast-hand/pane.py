"""One of the two windows of the fast hand's face: which moment stands in it, where it stands, and how it comes and goes.

`facewindows.py` makes the two and tells them what to show; it settles how Qt is to run before this is imported.
"""
import base64
import json
import os
import sys
import time

from PIL import Image
from PyQt6.QtCore import QEvent, QMetaObject, QObject, QRect, Qt, QTimer, Q_ARG, pyqtSignal, pyqtSlot

import ground

BOX_AT = 0.42               # the middle of the box: a little above the middle of the screen
CORNER = 32                 # the closing line stands so far from the edges at the lower right
BAR_LEFT, BAR_RIGHT = 12, 84    # free room beside the sign in the top bar; at the right the shell's own sign that the screen
                                # is shared comes up as soon as the hand looks at it, 60 pixels wide (measured)
SIGN_FROM_RIGHT = 116       # when the bar cannot be read: where the drawing has it
MORE_GROUND = 240           # below the box: it grows with a long sentence
DRAWS_MS = 2000             # a page that has drawn nothing by then is broken, and its window has the keyboard
LEAVES_MS = 900             # a page that does not say it is gone is taken away after this long,
SIGN_LEAVES_MS = 400        # and the sign, which the hand waits for, after this: its way out takes 0.35 s
TAKES_CLICKS_MS = 300       # by then the compositor's own way of showing a window is over, 0.19 s after its call (measured)
DOWN_MS = 20                # so often it is looked whether the keys are up again that were down when a question came
STAMP_MS = 2                # so long Qt needs to hear the X server's time of now
ASKS_AGAIN_MS, ASKS = 15, 100   # a window that did not get the keyboard asks for it again, so often


class Pane(QObject):
    """One of the two windows and what stands in it: nothing, a moment that is being built, one that stands, one that leaves."""

    told = pyqtSignal(dict)         # what the page says of him: a text, a key, a button
    placed = pyqtSignal()           # `place` is known, and the window about to show there
    _pictured = pyqtSignal(int, object, object)

    def __init__(self, window, screen, grounds, x):
        super().__init__()
        self.order = None           # what stands there or is being built
        self.place = None           # the part of the screen the window covers, or covered last
        self.up = False             # the page is loaded and its knot computed
        self._window, self._screen, self._grounds, self._x = window, screen, grounds, x
        self._next = None
        self._built = 0             # counts the moments: what comes late for an earlier one is nothing
        self._leaving = False
        self._sign_at = None        # a sign that comes back during a run stands where it stood
        self._patience = QTimer(singleShot=True, timeout=self._empty)
        self._undrawn = QTimer(singleShot=True, interval=DRAWS_MS, timeout=self.broke)
        self._stays = QTimer(singleShot=True, timeout=self.leave)
        self._keyboard = QTimer(interval=ASKS_AGAIN_MS, timeout=self._stamp)
        self._asks = 0
        self._drawn = self._takes_clicks = False
        self._clicks = QTimer(singleShot=True, interval=TAKES_CLICKS_MS, timeout=self._takes_them)
        self._down = frozenset()
        self._up = QTimer(interval=DOWN_MS, timeout=self._look_at_the_keys)
        window.installEventFilter(self)
        self._pictured.connect(self._arrive)
        window.setProperty("ear", self)

    # --- what the face wants of it --------------------------------------------------
    def show(self, order):
        """This moment, after the one that stands there has gone."""
        if self.order and (self._window.isVisible() or self._leaving):
            self.leave()
            self._next = order
        else:
            self._prepare(order)

    @property
    def moment(self):
        """What stands there or is being built, or `None`."""
        return None if self.order is None or self._leaving else self.order["moment"]

    def more(self, what, **news):
        self._run("more", what=what, **news)

    def leave(self):
        """All goes that was asked for; `order` is `None` when it has gone."""
        self._next = None
        if self.moment:
            self._leaving = True
            self._built += 1
            self._stays.stop()
            self._patience.start(SIGN_LEAVES_MS if self.order["moment"] == "working" else LEAVES_MS)
            self._run("leave")

    def forget_place(self):
        self._sign_at = self.place = None

    def mark(self, mark):
        self._window.setTitle("dxb-fast-hand-" + mark)

    def in_front(self):
        return self._x.in_front(self._window)

    # --- what the window says ---------------------------------------------------------
    @pyqtSlot(str)
    def heard(self, message):
        if not message.startswith("face "):
            print("page:", message, file=sys.stderr, flush=True)
            return
        said = json.loads(message[5:])
        if "up" in said:
            self.up = True
        elif "left" in said:
            self._empty()
        elif "ready" in said:
            if said["ready"] == self._built:
                self._stand(said["glass"], said["room"])
        elif "grown" in said:
            above, _, below, _ = said["room"]
            if not self._leaving and self._window.height() < (tall := above + said["glass"][1] + below):
                self._window.setHeight(tall)
        elif "drawn" in said:
            self._window.setProperty("pictures", 2)
        elif self.moment and said["n"] == self.order["n"]:      # else it is about the one before
            if said.get("input", [None])[0] == "shown":
                self._down = self._x.keys_down()
                self._up.start()
                said["input"].append(bool(self._down))
            self.told.emit(said)

    def _look_at_the_keys(self):
        """Of a key that went down over another window the page never hears, or never that it is up."""
        if not self._down & self._x.keys_down():
            self._up.stop()
            if self._down:
                self.more("up")

    @pyqtSlot()
    def seen(self):
        """What the page has drawn is in the window."""
        self._undrawn.stop()
        self._drawn = True
        self._appear()

    def eventFilter(self, window, event):
        if event.type() == QEvent.Type.Enter:
            self._takes_them()
        return False

    def _takes_them(self):
        self._takes_clicks = True
        self._appear()

    def _appear(self):
        """While the compositor brings a window in, a click on it still goes to the one beneath: a question is not seen before it takes
        the click, which the pointer coming to it shows, when it lies there."""
        if self._drawn and self.moment and (self._takes_clicks or self.moment != "question"):
            self._drawn = False
            self._window.setOpacity(1)
            self._run("seen")

    @pyqtSlot()
    def closed(self):
        """He closed the window by the desktop's own means."""
        if self.moment:
            self.told.emit({"close": [], "input": ["closed"], "n": self.order["n"]})

    @pyqtSlot()
    def broke(self):
        end_process("the page broke")

    # --- its way in and out -------------------------------------------------------------
    def _prepare(self, order):
        self.order = order
        self._built += 1
        screen = self._screen.size()        # a page that was never shown takes the screen for nothing wide and high (measured)
        self._run("prepare", **{**order, "number": order.get("n"), "n": self._built, "now": time.monotonic(), "screen": [screen.width(), screen.height()]})

    def _stand(self, glass, room):
        """The size is known: find the place, take the picture of what lies there, and only then show the window."""
        width, height = glass
        above, right, below, left = room
        screen, free, moment = self._screen.geometry(), self._screen.availableGeometry(), self.order["moment"]
        x, y = screen.center().x() - width // 2, screen.center().y() - height // 2
        if moment == "ask":
            y = round(screen.height() * BOX_AT) - height // 2
        elif moment == "closing":
            x, y = free.right() + 1 - CORNER - width, free.bottom() + 1 - CORNER - height
        whole = QRect(x - left, y - above, left + width + right, above + height + below)
        built = self._built
        if moment == "working":
            whole.moveTop(0)
            self._grounds.submit(self._look_at_the_bar, built, whole, free.top(), left, width)
        else:
            self._grounds.submit(self._look, built, whole, MORE_GROUND if moment == "ask" else 0)

    # Both run in the thread of the grounds.
    def _look(self, built, whole, more):
        self._pictured.emit(built, whole, self._ground_of(whole.adjusted(0, 0, 0, more)))

    def _look_at_the_bar(self, built, whole, bar, left, width):
        """The sign goes to the top bar, as far right as it covers nothing there."""
        screen = self._screen.geometry()
        half = QRect(screen.width() // 2, 0, screen.width() - screen.width() // 2, whole.height())
        picture = self._ground_of(half)
        if self._sign_at is None:
            found = picture and bar and ground.free_place(picture.crop((0, 0, half.width(), bar)), width, BAR_LEFT, BAR_RIGHT)
            self._sign_at = found or SIGN_FROM_RIGHT
        whole.moveLeft(screen.width() - self._sign_at - width - left)
        beneath = picture and picture.crop((whole.x() - half.x(), 0, whole.right() + 1 - half.x(), whole.height()))
        self._pictured.emit(built, whole, beneath)

    def _ground_of(self, area):
        """The picture of this area; what of it lies beyond the screen's edge is black."""
        there = area.intersected(self._screen.geometry())
        picture = ground.picture_of(there.x(), there.y(), there.width(), there.height())
        if picture is None or there == area:
            return picture
        whole = Image.new("RGB", (area.width(), area.height()))
        whole.paste(picture, (there.x() - area.x(), there.y() - area.y()))
        return whole

    def _arrive(self, built, whole, picture):
        if built != self._built:
            return
        self.place = whole
        self.placed.emit()
        if built != self._built:
            return      # it may not stand there now
        self._window.setGeometry(whole)
        self._window.setOpacity(0)      # until its first picture is there a window is a black board (seen)
        self._undrawn.start()
        self._drawn = self._takes_clicks = False
        self._clicks.start()
        self._run("arrive", ground=picture and "data:image/jpeg;base64," + base64.b64encode(ground.jpeg(picture)).decode())
        self._asks = ASKS
        self._stamp()
        if self.order["moment"] == "closing":
            self._stays.start(self.order["seconds"] * 1000)

    def _stamp(self):
        """The compositor gives the keyboard only to a window that names a later moment than his last key anywhere, and says so in a
        banner when it does not. Qt names the last moment it heard of; so it is told of now, right before the window comes."""
        self._x.touch(self._window)
        QTimer.singleShot(STAMP_MS, self._come)

    def _come(self):
        if not self.moment:
            return
        self._window.show()
        if self._takes_the_keyboard() and not self.in_front() and self._asks:
            self._asks -= 1
            self._window.requestActivate()
            self._keyboard.start()
        else:
            self._keyboard.stop()

    def _takes_the_keyboard(self):
        return not self._window.flags() & Qt.WindowType.WindowDoesNotAcceptFocus

    def _empty(self):
        for timer in (self._patience, self._keyboard, self._undrawn, self._clicks, self._up):
            timer.stop()
        self._window.hide()
        if self.order and self.order["moment"] == "closing":
            self.place = None       # it says nothing of where the sign will stand
        self.order, self._leaving = None, False
        order, self._next = self._next, None
        if order:
            self._prepare(order)

    def _run(self, name, **said):
        script = f"face.{name}({json.dumps(said)})"
        QMetaObject.invokeMethod(self._window, "run", Qt.ConnectionType.DirectConnection, Q_ARG("QVariant", script))


def end_process(why=None):
    if why:
        print(why, file=sys.stderr, flush=True)
    os._exit(1 if why else 0)       # the web processes go with it

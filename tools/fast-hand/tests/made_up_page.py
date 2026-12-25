"""A window of the face without a desktop: `pane.Pane` with a page that says and does only what a test tells it."""
import json
import re
from concurrent.futures import Future
from unittest import mock

from PyQt6.QtCore import QEvent, QCoreApplication, QObject, QRect, Qt, QVariant, pyqtSlot

import ground
import pane as panes


class X:
    """What the X server says."""

    def __init__(self):
        self.keys = set()

    def touch(self, window):
        pass

    def in_front(self, window):
        return window.shown

    def keys_down(self):
        return frozenset(self.keys)


class Page(QObject):
    """The window and the page in it."""

    def __init__(self, name):
        super().__init__()
        self._aside = name == "aside"
        self.shown, self.opacity, self.more, self.title = False, None, [], ""
        self.pane = self._ready = None

    # what `Pane` asks of its window
    isVisible = lambda self: self.shown
    height = lambda self: 500
    setGeometry = setHeight = requestActivate = lambda self, *_: None

    def flags(self):
        return Qt.WindowType.WindowDoesNotAcceptFocus if self._aside else Qt.WindowType.Widget

    def show(self):
        self.shown = True

    def hide(self):
        self.shown = False

    def setOpacity(self, value):
        self.opacity = value

    def setTitle(self, title):
        self.title = title

    @pyqtSlot(QVariant)
    def run(self, script):
        name, said = re.fullmatch(r"face\.(\w+)\((.*)\)", script, re.S).groups()
        said = json.loads(said)
        if name == "prepare":
            self._ready = said["n"]
        elif name == "more":
            self.more.append(said["what"])

    # what a test has the page do
    def says(self, **what):
        self.pane.heard("face " + json.dumps(what))

    def is_drawn(self):
        """Built, in its window, and its first picture painted."""
        self.says(ready=self._ready, glass=[600, 300], room=[50, 48, 72, 48])
        QCoreApplication.processEvents()
        for _ in range(20):
            QCoreApplication.processEvents()
        self.pane.seen()

    def pointer_comes(self):
        QCoreApplication.sendEvent(self, QEvent(QEvent.Type.Enter))

    def stands(self):
        self.is_drawn()
        self.pointer_comes()

    def goes(self):
        self.says(left=True)


class _AtOnce:
    """The thread that takes the pictures of the ground."""

    def submit(self, call, *what):
        call(*what)
        return Future()


class _Screen:
    def geometry(self):
        return QRect(0, 0, 3440, 1440)

    def availableGeometry(self):
        return QRect(0, 32, 3440, 1408)

    def size(self):
        return self.geometry().size()


def pane(x, name):
    page = Page(name)
    page.pane = panes.Pane(page, _Screen(), _AtOnce(), x)
    page.pane.page = page
    return page.pane


ground.picture_of = mock.Mock(return_value=None)        # no desktop, no picture of it

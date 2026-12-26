"""Hands a web address to the user's own browser by the desktop's opener, as a click on a link in a mail does: a new tab in the window and
profile he used last, in front of everything. Imported only when a real run starts; no unit test reaches it.

A program that has the keyboard may bring another one to the front, one in the background may not: the desktop only lights its icon then
(measured). What allows it is a notice that a program is starting, dated now, as every launcher gives one.
"""
import os
import time

import gi

gi.require_version("Gdk", "3.0")
from gi.repository import Gdk, Gio  # noqa: E402

DATE_BITS = 0xffffffff      # an X11 date is so long


class Opener:
    def __init__(self):
        self._display = None

    def browser(self, scheme):
        """The shown name of the program that opens addresses of this scheme, `""`: there is none."""
        app = Gio.AppInfo.get_default_for_uri_scheme(scheme)
        return app.get_display_name() if app else ""

    def open(self, address):
        if self._display is None:
            Gdk.set_allowed_backends("x11")
            self._display = Gdk.Display.open(os.environ.get("DISPLAY", ""))
        context = self._display.get_app_launch_context() if self._display else Gio.AppLaunchContext()
        if self._display:
            context.set_timestamp(int(time.monotonic() * 1000) & DATE_BITS)
        Gio.AppInfo.launch_default_for_uri(address, context)
        if self._display:
            self._display.flush()

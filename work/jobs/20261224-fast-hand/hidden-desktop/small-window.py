"""A small window that asks something: small-window.py <width> <height>. Opened in the middle of a text."""
import sys

import gi

gi.require_version("Gtk", "4.0")
from gi.repository import Gtk  # noqa: E402


def show(app):
    box = Gtk.Box(orientation=Gtk.Orientation.VERTICAL, spacing=10, margin_top=20, margin_start=20)
    box.append(Gtk.Label(label="Bu dosya silinsin mi?"))
    box.append(Gtk.Button(label="Sil"))
    box.append(Gtk.Entry())
    Gtk.ApplicationWindow(application=app, title="Emin misiniz?", default_width=int(sys.argv[1]),
                          default_height=int(sys.argv[2]), child=box).present()


app = Gtk.Application()
app.connect("activate", show)
app.run()

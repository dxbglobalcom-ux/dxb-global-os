"""A window of a program of its own, for the checks: twin-window.py <program's id> [title]. Two of them look the same to the last pixel."""
import sys
import gi
gi.require_version("Gtk", "4.0")
from gi.repository import Gtk  # noqa: E402

app = Gtk.Application(application_id=sys.argv[1])


def show(app):
    window = Gtk.ApplicationWindow(application=app, title="Twin", default_width=600, default_height=400)
    window.set_child(Gtk.TextView())
    window.present()


app.connect("activate", show)
app.run([])

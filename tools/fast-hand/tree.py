"""Walking accessibility's trees. Whoever imports this has set the version of Atspi; no unit test reaches it."""
from gi.repository import Atspi, Gio, GLib


def children(thing):
    """Its children; none when it does not answer."""
    try:
        return all_children(thing)
    except GLib.Error:
        return []


def all_children(thing):
    """Its children; `GLib.Error` when it does not answer."""
    found = [thing.get_child_at_index(n) for n in range(thing.get_child_count())]
    return [child for child in found if child is not None]


def below(thing, levels=None):
    """Everything under it, so many levels deep."""
    if levels != 0:
        for child in children(thing):
            yield child
            yield from below(child, levels and levels - 1)


def around(thing, levels):
    """Everything under the thing's ancestor this many levels up, but for the thing itself."""
    above = thing
    for _ in range(levels):
        above = above.get_parent() or above
    return (other for other in below(above) if other != thing)


def size(window):
    box = window.get_extents(Atspi.CoordType.WINDOW)
    return box.width, box.height


def corner(window):
    """Its upper left corner on the screen; only the shell's own windows know it."""
    box = window.get_extents(Atspi.CoordType.SCREEN)
    return box.x, box.y


def shown_name(name):
    """The name under which the desktop shows the program that calls itself so (`gnome-text-editor`: `Text Editor`)."""
    for program in Gio.AppInfo.get_all():
        command = (program.get_executable() or "").rpartition("/")[2]
        if program.should_show() and name in (program.get_id().removesuffix(".desktop"), program.get_startup_wm_class(), command, program.get_name()):
            return program.get_display_name()
    return name

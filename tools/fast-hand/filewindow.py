"""The way through GNOME's file window, the one every program gets that asks the desktop where to save or what to open.

A person, and the brain, writes the whole path at once. This window takes it nowhere: in the name box Save stays grey,
and the address box (ctrl+l) goes to folders only. So the hand gives it the folder and the name each in its place, and
then looks whether the window shows them. The name comes last: then the keyboard stands in the name box, where Return
saves. The Save or Open itself is not pressed here.
"""
import asyncio
from dataclasses import dataclass
import os
from pathlib import Path
import platform
import time

from lines import Step

SHOWN_S = 2         # until the window shows what it was given
LOOKS_APART_S = 0.05


WHY = "file_window"


class Lost(Exception):
    """The window does not do what it was told, or is not the one in front any more; the text says why."""

    def __init__(self, why=WHY):
        super().__init__(why)


@dataclass(frozen=True, kw_only=True)
class FileWindow:
    saves: bool                 # it has a name box
    name: str | None            # what stands in it
    typing: str | None          # what has the keyboard: "name", "place" (the address box) or neither
    places: tuple[str, ...]     # the names on the path bar
    ready: bool                 # its Save or Open button can be pressed
    asks: bool = False          # a window that asks something stands inside it
    accepts: str | None = None  # the words on its Save or Open button
    address: str | None = None  # what stands in the address box; `None`: it is not open, or nobody knows


def path_in(text):
    """The path a text to be typed is as a whole, or `None`."""
    if not text.startswith(("/", "~/")) or "\n" in text or "\t" in text:
        return None
    return Path(text).expanduser()


def parts(path, window, may_choose=True):
    """`(what to go to, name for the name box)`, or `None` when the window cannot be led there. `may_choose`: a file to be opened may
    be selected; without it, as in a browser that may send the file at once, the window is led to its folder alone."""
    if not window.saves:
        place = path if may_choose or path.is_dir() else path.parent
        return (place, None) if path.exists() else None
    if path.is_dir():
        return path, None
    return (path.parent, path.name) if path.parent.is_dir() else None


def is_shown(folder, places):
    """The path bar shows this very folder: a name of its own for where it starts, then every folder down to it."""
    starts = [folder, *folder.parents]
    if not 0 < len(places) <= len(starts):
        return False
    first, *names = places
    start = starts[len(names)]
    if list(folder.relative_to(start).parts) != names:
        return False
    if start == Path("/"):
        return _root() in first
    # The home has a name in the user's language, which nobody tells us; the root's it cannot be.
    return _root() not in first if start == Path.home() else os.path.ismount(start) and start.name in first


def _root():
    """What the path bar calls the root folder."""
    return platform.freedesktop_os_release()["NAME"]


async def fill_in(place, name, *, look, edit_name, hand):
    """Lead the window there. `look()` gives the `FileWindow` or `None`; `hand(step, field)` carries a step out as long as this
    field has the keyboard (`None`: whatever has it); `Lost` when the window does not do or show what it was told."""
    async def shows(wanted):
        deadline = time.monotonic() + SHOWN_S
        while not ((window := await asyncio.to_thread(look)) and wanted(window)):
            if time.monotonic() >= deadline or window and window.asks:
                raise Lost
            await asyncio.sleep(LOOKS_APART_S)
        if window.asks:
            raise Lost

    folder = place if place.is_dir() else place.parent
    await shows(lambda window: True)
    await hand(_press("ctrl", "l"), None)
    await shows(lambda window: window.typing == "place")
    # Without a `/` at its end: with one, the window completes it to the only folder inside.
    await hand(_type(str(place)), "place")
    # The window may have made another path of it, and Return would go there. The `/` it adds itself changes nothing.
    await shows(lambda window: window.typing == "place" and (window.address is None or Path(window.address) == place))
    await hand(_press("return"), "place")
    # A file to be opened is selected then; in a folder alone nothing is, and nothing can be pressed yet.
    await shows(lambda window: window.typing != "place" and is_shown(folder, window.places) and (window.ready or place == folder))
    if name is None:
        return
    if not (await asyncio.to_thread(look)).typing == "name":
        await asyncio.to_thread(edit_name)
        await shows(lambda window: window.typing == "name")
    await hand(_press("ctrl", "a"), "name")
    await hand(_type(name), "name")
    await shows(lambda window: window.typing == "name" and window.name == name and window.ready)


def _press(*keys):
    return Step(verb="press", raw=f"press {'+'.join(keys)}", keys=keys)


def _type(text):
    return Step(verb="type", raw=text, text=text)

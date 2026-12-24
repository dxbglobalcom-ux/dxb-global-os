"""The way through GNOME's file window, the one every program gets that asks the desktop where to save or what to open.

A person, and the brain, writes the whole path at once. This window takes it nowhere: in the name box Save stays grey,
and the address box (ctrl+l) goes to folders only. So the hand gives it the name and the folder each in its place, and
then looks whether the window shows them. The Save or Open itself is not pressed here.
"""
import asyncio
from dataclasses import dataclass
from pathlib import Path
import time

from lines import Step

SHOWN_S = 2         # until the window shows what it was given
LOOKS_APART_S = 0.05


class Lost(Exception):
    """The window does not do what it was told."""


@dataclass(frozen=True, kw_only=True)
class FileWindow:
    saves: bool                 # it has a name box
    name: str | None            # what stands in it
    typing: str | None          # what has the keyboard: "name", "place" (the address box) or neither
    places: tuple[str, ...]     # the names on the path bar
    ready: bool                 # its Save or Open button can be pressed


def path_in(text):
    """The path a text to be typed is as a whole, or `None`."""
    if not text.startswith(("/", "~/")) or "\n" in text or "\t" in text:
        return None
    return Path(text).expanduser()


def parts(path, window):
    """`(what to go to, name for the name box)`, or `None` when the window cannot be led there."""
    if not window.saves:
        return (path, None) if path.exists() else None
    if path.is_dir():
        return path, None
    return (path.parent, path.name) if path.parent.is_dir() else None


async def fill_in(place, name, *, look, edit_name, hand):
    """Lead the window there. `look()` gives the `FileWindow` or `None`, `hand(step)` carries a step out; `Lost` when the
    window does not show what it was given."""
    async def shows(wanted):
        deadline = time.monotonic() + SHOWN_S
        while not ((window := await asyncio.to_thread(look)) and wanted(window)):
            if time.monotonic() >= deadline:
                raise Lost
            await asyncio.sleep(LOOKS_APART_S)

    if name is not None:
        if (await asyncio.to_thread(look)).typing != "name":
            await asyncio.to_thread(edit_name)
            await shows(lambda window: window.typing == "name")
        await hand(_press("ctrl", "a"))
        await hand(_type(name))
    await hand(_press("ctrl", "l"))
    await shows(lambda window: window.typing == "place")
    # Without a `/` at its end: with one, the window completes it to the only folder inside.
    await hand(_type(str(place)))
    await hand(_press("return"))
    await shows(lambda window: window.typing != "place" and window.ready and name in (None, window.name)
                and (place.is_file() or place in (Path.home(), Path("/")) or place.name in window.places))


def _press(*keys):
    return Step(verb="press", raw=f"press {'+'.join(keys)}", keys=keys)


def _type(text):
    return Step(verb="type", raw=text, text=text)

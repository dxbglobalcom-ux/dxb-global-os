"""Which file a save would write over: what the front window's title tells of its document. Pure."""
from dataclasses import dataclass
from pathlib import Path
import re

# A save in these opens a save window, or is no save at all (in Files ctrl+s selects). Files also draws that save window,
# whose own button is asked about when it replaces a file.
_WITHOUT_A_FILE = {"Google Chrome", "Chromium", "Firefox", "Brave Browser", "Microsoft Edge", "org.gnome.Nautilus"}
_EDITOR = "gnome-text-editor"
_EDITOR_TITLE = re.compile(r"(.+) \((Draft|[~/].*)\) - Text Editor")


@dataclass(frozen=True)
class Document:
    file: Path | None       # `None`: it has no file yet, its save asks where to


def shown_in(program, title):
    """The `Document` of a program's window with this title, or `None` when it cannot be told."""
    if program in _WITHOUT_A_FILE:
        return Document(None)
    named = _EDITOR_TITLE.fullmatch(title) if program == _EDITOR else None
    if named is None:
        return None
    name, folder = named.groups()
    return Document(None if folder == "Draft" else Path(folder).expanduser() / name)

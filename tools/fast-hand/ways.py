"""What the brain is told about this desktop with every task: the lines of `ways.txt`."""
from pathlib import Path
import re

WAYS = Path(__file__).with_name("ways.txt")
_NAMES = {"DESKTOP": "Desktop", "DOWNLOAD": "Downloads", "TEMPLATES": "Templates", "PUBLICSHARE": "Public",
          "DOCUMENTS": "Documents", "MUSIC": "Music", "PICTURES": "Pictures", "VIDEOS": "Videos"}
_PLAIN = re.compile(r"[\w .-]+")


def told(path=WAYS, home=None):
    """The text, without our own `#` lines."""
    home = Path(home or Path.home())
    lines = [line for line in Path(path).read_text(encoding="utf-8").splitlines() if line and not line.startswith("#")]
    filled = (_folders(home) if line == "{folders}" else [line.replace("{home}", str(home))] for line in lines)
    return "\n".join(line for some in filled for line in some)


def _folders(home):
    """A line for each of the user's own folders, which may have names in the user's language. A name on the disk is no
    instruction: it stands in quotes, and one that is not a plain name is left out."""
    try:
        listed = (home / ".config/user-dirs.dirs").read_text(encoding="utf-8")
    except OSError:
        return []
    named = [(_NAMES.get(name), Path(where.replace("$HOME", str(home))))
             for name, where in re.findall(r'^XDG_(\w+)_DIR="(.+)"$', listed, re.M)]
    return [f'{name} is "{where}"' for name, where in named
            if name and where != home and where.is_dir() and all(map(_PLAIN.fullmatch, where.parts[1:]))]

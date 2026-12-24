"""What the brain is told about this desktop with every task: the lines of `ways.txt`."""
from pathlib import Path
import re

WAYS = Path(__file__).with_name("ways.txt")
_NAMES = {"DESKTOP": "Desktop", "DOWNLOAD": "Downloads", "TEMPLATES": "Templates", "PUBLICSHARE": "Public",
          "DOCUMENTS": "Documents", "MUSIC": "Music", "PICTURES": "Pictures", "VIDEOS": "Videos"}


def told(path=WAYS, home=None):
    """The text, without our own `#` lines."""
    home = Path(home or Path.home())
    lines = [line for line in Path(path).read_text(encoding="utf-8").splitlines() if line and not line.startswith("#")]
    return "\n".join(lines).replace("{home}", str(home)).replace("{folders}", _folders(home))


def _folders(home):
    """The user's own folders, which may have names in the user's language."""
    try:
        listed = (home / ".config/user-dirs.dirs").read_text(encoding="utf-8")
    except OSError:
        return ""
    named = [(_NAMES.get(name), Path(where.replace("$HOME", str(home))))
             for name, where in re.findall(r'^XDG_(\w+)_DIR="(.+)"$', listed, re.M)]
    there = [f"{name} is {where}" for name, where in named if name and where != home and where.is_dir()]
    return "; ".join(there) + "." if there else ""

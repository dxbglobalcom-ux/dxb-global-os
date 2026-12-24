"""Was the file really written? The brain says `saved <path>`; the disk knows."""
from pathlib import Path
import re

WAIT_S = 2          # a program may still be writing after the window has closed
CLOCK_S = 0.02      # a file's time comes from a coarser clock than ours


def paths_in(text):
    """The files a `done` text names after the word `saved`."""
    named = re.search(r"\bsaved\b:?\s*[\"'“]?([/~].*)", text, re.I)
    if named is None:
        return []
    return [Path(path.strip().rstrip("\"'”.")).expanduser() for path in re.split(r";\s+(?=[/~])", named[1])]


def written(path, since):
    """Its size, when a file is there that was written since that moment (`time.time()`), else `None`."""
    try:
        found = path.stat()
    except OSError:
        return None
    return found.st_size if path.is_file() and found.st_mtime >= since - CLOCK_S else None

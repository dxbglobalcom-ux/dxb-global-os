"""Was the file really written? The brain says `saved <path>`; the disk knows."""
from pathlib import Path
import re
import time

WAIT_S = 2          # a program may still be writing after the window has closed
LIMIT = 2           # a `done` without its file is refused once; the next one ends the run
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


class Promised:
    """What a `done` line says was saved is looked for on the disk before the line is taken."""

    def __init__(self, run):
        self.file = None        # the file the last save window was filled in with
        self._run = run
        self._missed = 0        # how often a `done` came without its file

    async def kept(self, text):
        """Whether all of it was written; the second time it was not ends the run."""
        for path in paths_in(text) or filter(None, [self.file]):
            deadline = time.monotonic() + WAIT_S
            while (size := written(path, self._run.began_at)) is None:
                if time.monotonic() >= deadline:
                    self._missed += 1
                    if self._missed >= LIMIT:
                        self._run.fail("not_saved", f"the brain says it is done, but {path} was not written")
                        self._run.check()
                    return False
                await self._run.nap(self._run.settings.min_gap_s)
            self._run.log.write("saved", path=str(path), bytes=size)
        return True

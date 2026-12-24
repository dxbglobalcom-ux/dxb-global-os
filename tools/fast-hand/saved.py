"""Which files a run has written, and whether what the brain says was saved is there: it says `saved <path>`; the disk knows."""
from pathlib import Path
import re
import time

WAIT_S = 2          # a program may still be writing after the window has closed
LIMIT = 2           # a `done` without its file is refused once; the next one ends the run
CLOCK_S = 0.02      # a file's time comes from a coarser clock than ours


def paths_in(text):
    """The files a `done` text names after the word `saved`; `not saved` names none."""
    named = re.search(r"(?<!\bnot )\bsaved\b:?\s*([\"'“]?[/~].*)", text, re.I)
    return [_path(claimed.strip()) for claimed in re.split(r";\s+(?=[\"'“]?[/~])", named[1])] if named else []


def _path(claimed):
    """In quotes it stands as it is; else a dot at its end belongs to the sentence, unless a file is called so."""
    if quoted := re.match(r"[\"'“](.+)[\"'”]", claimed):
        return Path(quoted[1]).expanduser()
    path = Path(claimed.strip("\"'“”")).expanduser()
    return path if path.exists() else Path(claimed.strip("\"'“”.")).expanduser()


def written(path, since):
    """Its size, when a file is there that was written since that moment (`time.time()`), else `None`."""
    try:
        found = path.stat()
    except OSError:
        return None
    return found.st_size if path.is_file() and found.st_mtime >= since - CLOCK_S else None


def state(path):
    """What tells this very file, as it is now, from another and from itself after a change; `None`: there is none."""
    try:
        found = path.stat()
    except OSError:
        return None
    return found.st_dev, found.st_ino, found.st_size, found.st_mtime_ns


class Files:
    """The files this run has to do with."""

    def __init__(self):
        self.filled = []        # what the save windows were filled in with, the last one last
        self._written = {}      # path -> its state right after the run wrote it

    def note(self, path, before):
        """A save of ours is over, before which the file's state was `before`. Whether it has written the file."""
        now = state(path)
        if now in (None, before):
            return False
        self._written[path] = now
        return True

    def ours(self, path):
        """This run wrote the file itself, and nobody has touched it since."""
        return path in self._written and state(path) == self._written[path]

    def may_be_claimed(self, paths):
        """Saved means saved where it was asked: in the file the last save window was filled in with, and beside it only in
        others that went through this run's hands."""
        return not self.filled or self.filled[-1] in paths and all(path in self.filled or path in self._written for path in paths)


class Promised:
    """What a `done` line says was saved is looked for on the disk before the line is taken."""

    def __init__(self, run):
        self._run = run
        self._missed = 0        # how often a `done` came without its file

    async def kept(self, text):
        """Whether all of it was written; the second time it was not ends the run."""
        run = self._run
        paths = paths_in(text) or run.files.filled[-1:]
        if not run.files.may_be_claimed(paths):
            return self._miss(f"the brain says it saved {', '.join(map(str, paths))}, and the file was to be {run.files.filled[-1]}")
        deadline = time.monotonic() + WAIT_S
        while None in (sizes := [written(path, run.began_at) for path in paths]):
            if time.monotonic() >= deadline:
                return self._miss(f"the brain says it is done, but {paths[sizes.index(None)]} was not written")
            await run.nap(run.settings.min_gap_s)
        for path, size in zip(paths, sizes):
            run.log.write("saved", path=str(path), bytes=size)
        return True

    def _miss(self, message):
        self._missed += 1
        if self._missed >= LIMIT:
            self._run.fail("not_saved", message)
            self._run.check()
        return False

"""One at a time: a lock on a file or a folder, which ends with the process that holds it."""
from contextlib import contextmanager
from pathlib import Path
import fcntl
import json
import os


class Taken(Exception):
    """Somebody else holds it."""


class NotThisLock(ValueError):
    """The descriptor given is not one of this lock."""


@contextmanager
def alone(path, who=None):
    """Hold the lock on `path`; `Taken` when somebody else does. A file that is missing is made. `who`: written into it, for those
    who come and find it taken (`holder`)."""
    held = os.open(path, os.O_RDONLY if os.path.isdir(path) else os.O_RDWR | os.O_CREAT, 0o600)
    try:
        try:
            fcntl.flock(held, fcntl.LOCK_EX | fcntl.LOCK_NB)
        except BlockingIOError:
            raise Taken(path) from None
        if who:
            os.ftruncate(held, 0)
            os.pwrite(held, (json.dumps(who) + "\n").encode(), 0)
        try:
            yield
        finally:
            if who:     # who comes next and reads before its holder has written finds nobody, not us
                os.ftruncate(held, 0)
    finally:
        os.close(held)


@contextmanager
def handed_over(path, descriptor):
    """As `alone`, by the very descriptor that whoever has started this process holds the lock with: it is looked at, never taken
    again. It is not handed on."""
    try:
        given, wanted = os.fstat(descriptor), os.stat(path)
    except (OSError, TypeError, OverflowError) as exc:
        raise NotThisLock(f"{descriptor!r} is no descriptor of {path}") from exc
    if (given.st_dev, given.st_ino) != (wanted.st_dev, wanted.st_ino):
        raise NotThisLock(f"{descriptor} is not a descriptor of {path}")
    if not _holds_the_lock(descriptor):
        raise NotThisLock(f"{descriptor} does not hold the lock on {path}")
    os.set_inheritable(descriptor, False)
    try:
        yield
    finally:
        os.close(descriptor)


def _holds_the_lock(descriptor):
    """The kernel lists with each open file the locks that are held through it: another descriptor of the same file has none."""
    told = Path(f"/proc/self/fdinfo/{descriptor}").read_text()
    return any("FLOCK" in line and "WRITE" in line for line in told.splitlines() if line.startswith("lock:"))


def holder(path):
    """What the one who holds the lock has written into it, `{}` when that cannot be read."""
    try:
        with open(path, encoding="utf-8") as file:
            who = json.loads(file.readline())
    except (OSError, ValueError):
        return {}
    return who if isinstance(who, dict) else {}

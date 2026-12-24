"""One at a time: a lock on a file or a folder, which ends with the process that holds it."""
from contextlib import contextmanager
import fcntl
import os


class Taken(Exception):
    """Somebody else holds it."""


@contextmanager
def alone(path):
    """Hold the lock on `path`; `Taken` when somebody else does. A file that is missing is made."""
    held = os.open(path, os.O_RDONLY if os.path.isdir(path) else os.O_RDWR | os.O_CREAT, 0o600)
    try:
        try:
            fcntl.flock(held, fcntl.LOCK_EX | fcntl.LOCK_NB)
        except BlockingIOError:
            raise Taken(path) from None
        yield
    finally:
        os.close(held)

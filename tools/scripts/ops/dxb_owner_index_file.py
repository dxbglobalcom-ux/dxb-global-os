"""The owner index's file and its folder: one header and the float32 vectors, checksummed, private, written
atomically, beside the refresh's lock and failure stamp.

open_folder() gives ~/.local/state/dxb/lookup as a descriptor only when every step to it is this user's own real
directory; every file here is then reached through that descriptor, never through a path. read() trusts nothing:
a missing, foreign, linked, special, damaged or differently shaped file is None and is rebuilt.
"""
from array import array
import fcntl
import hashlib
import json
import math
import os
from pathlib import Path
import re
import stat
import threading
import time
from typing import NamedTuple

MAGIC = b"DXB-OWNER-INDEX/2\n"
STEPS = (".local", "state", "dxb", "lookup")    # from the home directory down
OWNER = re.compile(r"[BC]\d{1,4}(?:-[a-z]{1,8})?|W\d{1,3}:\d{1,5}")    # a board row's code, a wishes bullet
DIGEST = re.compile(r"[0-9a-f]{20}")
MOST = 4096                                     # owners in one index


class NotOurs(Exception):
    """The state folder cannot be used: a step to it is missing its owner, a link, or not a directory."""


class Index(NamedTuple):
    key: str
    owners: list        # [(owner id, text digest)] in file order
    dims: list          # each model's vector size, in the models' order
    data: array         # float32: per owner, each model's unit vector in the models' order
    revisions: list     # each model's digest as the service listed it when the vectors were made

    def keep(self, wanted):
        """The same index restricted to the (owner, digest) pairs in `wanted`."""
        stride, data, owners = sum(self.dims), array("f"), []
        for i, pair in enumerate(self.owners):
            if tuple(pair) in wanted:
                owners.append(pair)
                data.extend(self.data[i * stride:(i + 1) * stride])
        return self._replace(owners=owners, data=data)


def open_folder():
    """A descriptor of the state folder, made 0700 where it is absent. NotOurs when a step is not ours."""
    try:
        fd = os.open(Path.home(), os.O_RDONLY | os.O_DIRECTORY)
    except (OSError, RuntimeError) as error:
        raise NotOurs(f"the home directory cannot be opened ({type(error).__name__})") from None
    for step in STEPS:
        try:
            try:
                os.mkdir(step, 0o700, dir_fd=fd)
            except FileExistsError:
                pass
            below = os.open(step, os.O_RDONLY | os.O_DIRECTORY | os.O_NOFOLLOW, dir_fd=fd)
        except OSError as error:
            raise NotOurs(f"the state folder's step {step} is not a directory that can be used "
                          f"({type(error).__name__})") from None
        finally:
            os.close(fd)
        fd, info = below, os.fstat(below)
        if info.st_uid != os.getuid():
            os.close(fd)
            raise NotOurs(f"the state folder's step {step} belongs to another user")
    if stat.S_IMODE(info.st_mode) != 0o700:
        os.fchmod(fd, 0o700)
    return fd


def take_lock(folder, name):
    """The refresh lock's descriptor when this process now holds it, else None. Closing it, or the death of
    every process holding the descriptor, frees it."""
    fd = os.open(name, os.O_RDWR | os.O_CREAT | os.O_NOFOLLOW, 0o600, dir_fd=folder)
    if hold(fd):
        return fd
    os.close(fd)
    return None


def hold(fd):
    """Whether the advisory lock on `fd` is now this open file's."""
    try:
        fcntl.flock(fd, fcntl.LOCK_EX | fcntl.LOCK_NB)
    except OSError:
        return False
    return True


def stamp(folder, name, failed):
    """Leave the failure stamp, dated now, or clear it."""
    if failed:
        os.close(os.open(name, os.O_WRONLY | os.O_CREAT | os.O_TRUNC | os.O_NOFOLLOW, 0o600, dir_fd=folder))
        os.utime(name, dir_fd=folder, follow_symlinks=False)
    else:
        try:
            os.unlink(name, dir_fd=folder)
        except FileNotFoundError:
            pass


def stamped_within(folder, name, seconds):
    """Whether a failure stamp was left in the last `seconds`. A stamp dated in the future is none."""
    try:
        info = os.stat(name, dir_fd=folder, follow_symlinks=False)
    except OSError:
        return False
    return stat.S_ISREG(info.st_mode) and 0 <= time.time() - info.st_mtime < seconds


def _sound(data, dims):
    """Whether every model's part of every owner is a finite vector of unit length."""
    view, at = memoryview(data), 0
    while at < len(view):
        for size in dims:
            if not abs(math.sumprod(view[at:at + size], view[at:at + size]) - 1) < 1e-3:
                return False
            at += size
    return True


def read(folder, name, models):
    """The index `name` in `folder` made by `models`, or None when it is missing, not ours, foreign or damaged."""
    try:
        fd = os.open(name, os.O_RDONLY | os.O_NOFOLLOW | os.O_NONBLOCK, dir_fd=folder)   # a FIFO opens at once
    except OSError:
        return None
    with os.fdopen(fd, "rb") as handle:
        info = os.fstat(handle.fileno())
        if not stat.S_ISREG(info.st_mode) or info.st_uid != os.getuid() or info.st_size > 64 << 20:
            return None
        raw = handle.read()
    body = raw[len(MAGIC) + 20:]
    if not raw.startswith(MAGIC) or hashlib.sha1(body).digest() != raw[len(MAGIC):len(MAGIC) + 20]:
        return None
    try:
        size = int.from_bytes(body[:4], "big")
        head = json.loads(body[4:4 + size])
        data = array("f", body[4 + size:])
        owners = [tuple(pair) for pair in head["owners"]]
        dims, revisions = head["dims"], head["revisions"]
        if (head["models"] != list(models) or not all(type(d) is int and 8 <= d <= 8192 for d in dims)
                or not len(dims) == len(revisions) == len(models) or len(owners) > MOST
                or not all(isinstance(r, str) and len(r) <= 128 for r in revisions)
                or len(data) != len(owners) * sum(dims) or not isinstance(head["key"], str)
                or not all(len(p) == 2 and all(isinstance(x, str) for x in p) for p in owners)
                or not all(OWNER.fullmatch(owner) and DIGEST.fullmatch(digest) for owner, digest in owners)
                or len({owner for owner, _ in owners}) != len(owners) or not _sound(data, dims)):
            return None
        return Index(head["key"], owners, dims, data, revisions)
    except (ValueError, KeyError, TypeError):
        return None


def write(folder, name, index, models):
    """Replace the index `name` in `folder` in one rename. The caller holds the refresh lock."""
    if len(index.owners) > MOST:
        raise ValueError(f"an index of {len(index.owners)} owners is more than the {MOST} a file may hold")
    head = json.dumps({"key": index.key, "models": list(models), "dims": index.dims, "owners": index.owners,
                       "revisions": index.revisions}).encode()
    body = len(head).to_bytes(4, "big") + head + index.data.tobytes()
    temporary = f".{name}.{os.getpid()}.{threading.get_ident()}"
    try:
        flags = os.O_WRONLY | os.O_CREAT | os.O_EXCL | os.O_NOFOLLOW
        with open(os.open(temporary, flags, 0o600, dir_fd=folder), "wb") as handle:
            handle.write(MAGIC + hashlib.sha1(body).digest() + body)
        os.replace(temporary, name, src_dir_fd=folder, dst_dir_fd=folder)
    finally:
        try:
            os.unlink(temporary, dir_fd=folder)
        except FileNotFoundError:
            pass

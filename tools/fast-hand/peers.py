"""Who is at the other end of a socket, and who has the desktop: as the kernel tells it, not as anybody says of himself."""
import os
from pathlib import Path
import socket
import struct

LOCK = "dxb-fast-hand.lock"         # in $XDG_RUNTIME_DIR: whoever holds it has the desktop
_CALLER = struct.Struct("3i")       # process, user, group


def process_at(link):
    """The process at the other end of this Unix socket, or `None` when it is not one of this user. `link`: the socket or its number."""
    with socket.socket(fileno=os.dup(link if isinstance(link, int) else link.fileno())) as same:
        process, user, _ = _CALLER.unpack(same.getsockopt(socket.SOL_SOCKET, socket.SO_PEERCRED, _CALLER.size))
    return process if user == os.getuid() else None


def holder_of(lock):
    """The process that has taken this lock, also when it has ended and one it has handed the lock to lives on; `None`: it is free."""
    try:
        file = os.stat(lock)
    except FileNotFoundError:
        return None
    this = f"{os.major(file.st_dev):02x}:{os.minor(file.st_dev):02x}:{file.st_ino}"
    for line in Path("/proc/locks").read_text().splitlines():
        _, kind, _, _, process, where, *_ = line.split()
        if (kind, where) == ("FLOCK", this):
            return int(process)
    return None


def lives(process):
    return Path(f"/proc/{process}").exists()


def is_the_box(link):
    """Whether the box that has the desktop is at the other end."""
    process = process_at(link)
    return process is not None and process == holder_of(Path(os.environ["XDG_RUNTIME_DIR"]) / LOCK)


def is_program(link, path):
    """Whether this program of ours, started as `python -B <path>`, is at the other end."""
    try:
        said = Path(f"/proc/{process_at(link)}/cmdline").read_bytes().split(b"\0")
    except OSError:
        return False
    return said[1:3] == [b"-B", os.fsencode(path)]

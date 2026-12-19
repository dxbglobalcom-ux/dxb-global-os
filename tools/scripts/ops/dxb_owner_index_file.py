"""The owner index's file: one header and the float32 vectors, checksummed, private, written atomically.

read() trusts nothing: a missing, foreign, linked, damaged or differently shaped file is None and is rebuilt.
"""
from array import array
import hashlib
import json
import os
import stat
import threading
from typing import NamedTuple

MAGIC = b"DXB-OWNER-INDEX/1\n"


class Index(NamedTuple):
    key: str
    owners: list        # [(owner id, text digest)] in file order
    dims: list          # each model's vector size, in the models' order
    data: array         # float32: per owner, each model's unit vector in the models' order

    def keep(self, wanted):
        """The same index restricted to the (owner, digest) pairs in `wanted`."""
        stride, data, owners = sum(self.dims), array("f"), []
        for i, pair in enumerate(self.owners):
            if tuple(pair) in wanted:
                owners.append(pair)
                data.extend(self.data[i * stride:(i + 1) * stride])
        return self._replace(owners=owners, data=data)


def read(path, models):
    """The index at `path` made by `models`, or None when it is missing, not ours, foreign or damaged."""
    try:
        fd = os.open(path, os.O_RDONLY | os.O_NOFOLLOW)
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
        if (head["models"] != list(models) or not all(type(d) is int and d > 0 for d in head["dims"])
                or len(data) != len(owners) * sum(head["dims"]) or not isinstance(head["key"], str)
                or not all(len(p) == 2 and all(isinstance(x, str) for x in p) for p in owners)):
            return None
        return Index(head["key"], owners, head["dims"], data)
    except (ValueError, KeyError, TypeError):
        return None


def write(path, index, models):
    """Replace the file at `path` in one rename, inside a directory only this user may enter."""
    path.parent.mkdir(parents=True, exist_ok=True, mode=0o700)
    os.chmod(path.parent, 0o700)
    head = json.dumps({"key": index.key, "models": list(models), "dims": index.dims, "owners": index.owners}).encode()
    body = len(head).to_bytes(4, "big") + head + index.data.tobytes()
    temporary = path.parent / f".{path.name}.{os.getpid()}.{threading.get_ident()}"
    try:
        with open(os.open(temporary, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600), "wb") as handle:
            handle.write(MAGIC + hashlib.sha1(body).digest() + body)
        os.replace(temporary, path)
    finally:
        temporary.unlink(missing_ok=True)

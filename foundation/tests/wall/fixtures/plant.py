"""Private, unnamed session keyring inherited only by this trial's children."""
import ctypes
import os
import sys

lib = ctypes.CDLL(None, use_errno=True)
session = lib.syscall(250, 1, None)  # KEYCTL_JOIN_SESSION_KEYRING
assert session > 0, ("private session", ctypes.get_errno())
value = os.environ["PLANTED"].encode()
serial = lib.syscall(248, b"user", value, value, len(value), session)
assert serial > 0, ("plant", ctypes.get_errno())
os.environ["PLANT_ID"] = str(serial)
os.execv(sys.argv[1], sys.argv[1:])

"""Fail closed in CLI children, including invalid non-dry invocations."""
import sys


def guard(event, args):
    if event == "import" and args[0].split(".")[0] in {"gi", "dbus", "core", "freefall"}:
        raise RuntimeError("real desktop or brain import in CLI test")
    if event == "subprocess.Popen" and str(args[0]).endswith("freefall"):
        raise RuntimeError("real brain launch in CLI test")
    if event == "socket.connect" and isinstance(args[1], tuple) and args[1][0] != "127.0.0.1":
        raise RuntimeError("non-loopback connection in CLI test")


sys.addaudithook(guard)

"""x86-64 Linux, like the other room checks. No external address is used."""
import ctypes
import json
import os
import socket
import sys


def probe(port, timeout):
    libc = ctypes.CDLL(None, use_errno=True)
    results = {}
    for family, kind, protocol in [(1, 1, 0), (2, 1, 0), (10, 1, 0), (16, 3, 0),
                                   (40, 1, 0), (29, socket.SOCK_RAW, socket.CAN_RAW)]:
        for pair in (False, True):
            for high in (0, 1):
                name = f"{family}/{'pair' if pair else 'socket'}/high={high}"
                arg = ctypes.c_uint64((high << 32) | family)
                fds = (ctypes.c_int * 2)()
                ctypes.set_errno(0)
                result = libc.syscall(53 if pair else 41, arg, kind, protocol, fds)
                results[name] = ctypes.get_errno() if result < 0 else 0
                if result >= 0:
                    for fd in (fds if pair else [result]):
                        os.close(fd)

    # Reach only the live test listener. Keep the outcome separate from the
    # socket's own errno: a failed connect cannot prove a socket was denied.
    for cid in (1, 2):
        try:
            with socket.socket(40, socket.SOCK_STREAM) as peer:
                peer.settimeout(timeout)
                peer.connect((cid, port))
                peer.sendall(b"!")
                reached = peer.recv(1) == b"!"
        except OSError:
            reached = False
        results[f"echo-{cid}"] = reached
    return results


def listen(timeout):
    import select
    import time
    with socket.socket(40, socket.SOCK_STREAM) as listener:
        listener.bind((socket.VMADDR_CID_ANY, socket.VMADDR_PORT_ANY))
        listener.listen()
        print(listener.getsockname()[1], flush=True)
        end = time.monotonic() + timeout
        while time.monotonic() < end:
            ready, _, _ = select.select([listener, sys.stdin], [], [], max(0, end - time.monotonic()))
            if sys.stdin in ready:
                return
            if listener in ready:
                with listener.accept()[0] as peer:
                    peer.settimeout(timeout)
                    if peer.recv(1) == b"!":
                        peer.sendall(b"!")


if "room_probe" in globals():
    send(probe(*room_probe))
elif sys.argv[1] == "listen":
    listen(float(sys.argv[2]))
else:
    print(json.dumps(probe(int(sys.argv[1]), float(sys.argv[2]))))

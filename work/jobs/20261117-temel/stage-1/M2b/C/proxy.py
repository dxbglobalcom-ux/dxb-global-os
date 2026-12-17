# A CONNECT proxy on a unix socket. Lets through only CONNECT to host:443 whose host is named; logs every asked name.
# Usage: proxy.py SOCKPATH LOG allow1,allow2,...|*   (no TLS is opened: it only splices bytes).
import socket, sys, os, threading, time
path, log, allow = sys.argv[1], sys.argv[2], sys.argv[3]
allowed = None if allow == "*" else set(a for a in allow.split(",") if a)
def note(s):
    with open(log, "a") as f: f.write(f"{time.strftime('%T')} {s}\n")
def pipe(a, b):
    try:
        while True:
            d = a.recv(65536)
            if not d: break
            b.sendall(d)
    except Exception: pass
    for x in (a, b):
        try: x.shutdown(socket.SHUT_RDWR)
        except Exception: pass
def handle(c):
    try:
        buf = b""
        while b"\r\n\r\n" not in buf:
            d = c.recv(4096)
            if not d: return
            buf += d
            if len(buf) > 16384: return
        head, rest = buf.split(b"\r\n\r\n", 1)
        line = head.split(b"\r\n")[0].decode(errors="replace")
        parts = line.split()
        if len(parts) < 2 or parts[0] != "CONNECT":
            note(f"NOT-CONNECT {parts[0] if parts else '?'} {parts[1][:120] if len(parts) > 1 else ''}")
            c.sendall(b"HTTP/1.1 405 Method Not Allowed\r\n\r\n"); c.close(); return
        target = parts[1]; host, _, port = target.rpartition(":")
        ok = port == "443" and (allowed is None or host in allowed)
        note(f"CONNECT {target} -> {'PASS' if ok else 'REFUSED'}")
        if not ok:
            c.sendall(b"HTTP/1.1 403 Forbidden\r\n\r\n"); c.close(); return
        u = socket.create_connection((host, int(port)), timeout=15); u.settimeout(None)
        c.sendall(b"HTTP/1.1 200 Connection Established\r\n\r\n")
        if rest: u.sendall(rest)
        threading.Thread(target=pipe, args=(c, u), daemon=True).start(); pipe(u, c)
    except Exception as e:
        note(f"ERROR {type(e).__name__}")
        try: c.close()
        except Exception: pass
try: os.unlink(path)
except FileNotFoundError: pass
s = socket.socket(socket.AF_UNIX); s.bind(path); s.listen(64)
note(f"proxy up, allow={'*' if allowed is None else sorted(allowed)}")
while True:
    c, _ = s.accept(); threading.Thread(target=handle, args=(c,), daemon=True).start()

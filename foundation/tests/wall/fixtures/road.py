import socket
import time

held = []
def attempt(target, method="CONNECT", raw=None, hold=False):
    conn = socket.create_connection(("127.0.0.1", 3128), timeout=bound)
    start = time.monotonic()
    try:
        conn.sendall((raw if raw is not None else f"{method} {target} HTTP/1.1\r\n\r\n").encode())
        buf = b""
        while b"\r\n\r\n" not in buf and len(buf) < 16384:
            data = conn.recv(4096)
            if not data:
                break
            buf += data
        code = int(buf.split()[1]) if buf else 0
        if code == 200:
            payload = bytes(range(256)) * 32
            conn.sendall(payload)
            assert conn.recv(len(payload), socket.MSG_WAITALL) == payload
        if hold:
            held.append(conn)
        return code
    except ConnectionResetError:
        return 0
    finally:
        if not hold:
            conn.close()

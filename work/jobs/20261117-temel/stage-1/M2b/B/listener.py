# TCP canary listener: answers each connection with one word, logs that a connection came. Usage: listener.py PORT WORD LOG
import socket, sys, time
port, word, log = int(sys.argv[1]), sys.argv[2], sys.argv[3]
s = socket.socket(); s.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1); s.bind(("127.0.0.1", port)); s.listen(16)
while True:
    c, a = s.accept()
    with open(log, "a") as f: f.write(f"{time.strftime('%T')} tcp connection from {a[0]}\n")
    try: c.sendall((word + "\n").encode())
    except Exception: pass
    c.close()

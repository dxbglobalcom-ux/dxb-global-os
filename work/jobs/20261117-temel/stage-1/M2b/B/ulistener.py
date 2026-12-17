# Unix-socket canary listener. Usage: ulistener.py PATH WORD LOG
import socket, sys, os, time
path, word, log = sys.argv[1], sys.argv[2], sys.argv[3]
try: os.unlink(path)
except FileNotFoundError: pass
s = socket.socket(socket.AF_UNIX); s.bind(path); s.listen(16)
while True:
    c, _ = s.accept()
    with open(log, "a") as f: f.write(f"{time.strftime('%T')} unix connection\n")
    try: c.sendall((word + "\n").encode())
    except Exception: pass
    c.close()

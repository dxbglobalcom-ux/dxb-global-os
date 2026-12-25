"""In the place of `facewindows.py` for a test of `face.Face`: notes every order in $MADE_UP/orders.jsonl and says what $MADE_UP/says.jsonl
holds, line by line, as it grows."""
import json
import os
from pathlib import Path
import socket
import threading
import time

FOLDER, DOOR = Path(os.environ["MADE_UP"]), Path(os.environ["XDG_RUNTIME_DIR"]) / "dxb-fast-hand-face.sock"


def listen(link):
    with link.makefile() as orders, open(FOLDER / "orders.jsonl", "a", buffering=1) as noted:
        for order in orders:
            noted.write(json.dumps(json.loads(order) | {"windows": os.getpid()}) + "\n")
    os._exit(0)


DOOR.unlink(missing_ok=True)
with socket.socket(socket.AF_UNIX) as door:
    door.bind(os.fspath(DOOR))
    door.listen()
    link, _ = door.accept()
    threading.Thread(target=listen, args=(link,), daemon=True).start()
    (FOLDER / "says.jsonl").touch()
    with open(FOLDER / "says.jsonl") as says:
        while True:
            if line := says.readline():
                link.sendall(line.encode())
            else:
                time.sleep(0.005)

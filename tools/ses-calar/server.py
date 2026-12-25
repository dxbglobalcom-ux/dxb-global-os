#!/usr/bin/env python3
"""DxB Ses Çalar: shows the voice library folders side by side. Local only. Hearts are kept in HEARTS (relative paths)."""
import json, os, queue, re, subprocess, threading, time
from concurrent.futures import ThreadPoolExecutor
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, urlparse

ROOT = os.path.expanduser("~/Desktop/DxB - Ses Kütüphanesi")
HERE = os.path.dirname(os.path.abspath(__file__))
DATA = os.path.expanduser("~/.local/share/dxb/ses-calar")
HEARTS, LENGTHS = f"{DATA}/hearts.json", f"{DATA}/lengths.json"
SAID = f"{DATA}/said.json"  # what he said about a voice while talking: {id: {v: good|ok|no, q: [{t, w}]}}
TYPES = {".wav": "audio/wav", ".mp3": "audio/mpeg", ".m4a": "audio/mp4", ".ogg": "audio/ogg", ".flac": "audio/flac"}
NOTES = f"{DATA}/notes.json"  # his notes and questions on a voice, and our answers; sessions use notes.py
COPIES = ("Arşiv - Aynı kayıtların kopyaları", "Diğer kopyalar")
PORT = 8199
lock, listeners = threading.Lock(), []
os.makedirs(DATA, exist_ok=True)


def load(p, d):
    try:
        with open(p, encoding="utf-8") as f: return json.load(f)
    except (OSError, ValueError): return d


def save(p, v):
    with open(p + ".tmp", "w", encoding="utf-8") as f: json.dump(v, f, ensure_ascii=False, indent=1)
    os.replace(p + ".tmp", p)


TR = {c: i for i, c in enumerate("abcçdefgğhıijklmnoöpqrsştuüvwxyz")}
def natural(s):
    s = s.replace("İ", "i").replace("I", "ı").lower()
    return [(0, int(t), []) if t.isdigit() else (1, 0, [TR.get(c, -1 if not c.isalnum() else 99) for c in t])
            for t in re.split(r"(\d+)", s) if t]


def walk(d):  # folders first, then files: the order he sees in the file window
    try: names = [n for n in os.listdir(d) if not n.startswith(".") and n not in COPIES]
    except OSError: return
    names.sort(key=natural)
    for n in names:
        if os.path.isdir(f"{d}/{n}"): yield from walk(f"{d}/{n}")
    for n in names:
        p = f"{d}/{n}"
        if os.path.isfile(p) and os.path.splitext(n)[1].lower() in TYPES: yield p


def length(p):
    r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p],
                       capture_output=True, text=True)
    try: return round(float(r.stdout), 2)
    except ValueError: return 0


def library():
    with lock:
        known, files = load(LENGTHS, {}), list(walk(ROOT))
        key = {p: f"{os.path.relpath(p, ROOT)}|{int(os.stat(p).st_mtime)}" for p in files}
        new = [p for p in files if key[p] not in known]
        if new:
            with ThreadPoolExecutor(8) as ex: known.update(zip((key[p] for p in new), ex.map(length, new)))
        if new or len(known) != len(files): save(LENGTHS, {key[p]: known[key[p]] for p in files})
        out = {}
        for p in files:
            rel = os.path.relpath(p, ROOT); parts = rel.split("/")
            out.setdefault(parts[0] if len(parts) > 1 else "Kütüphane", []).append(
                {"id": rel, "name": os.path.splitext(parts[-1])[0], "sub": " › ".join(parts[1:-1]), "sec": known[key[p]]})
        return {"folders": [{"name": k, "items": v} for k, v in out.items()], "hearts": load(HEARTS, []), "said": load(SAID, {}), "notes": load(NOTES, [])}


def tell(msg, newest=False):
    with lock: qs = listeners[-1:] if newest else list(listeners)
    for q in qs: q.put(msg)
    return len(qs)


class H(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"
    def log_message(self, *a): pass

    def reply(self, body, kind="application/json", code=200):
        body = body if isinstance(body, bytes) else json.dumps(body, ensure_ascii=False).encode()
        self.send_response(code); self.send_header("Content-Type", kind); self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store"); self.end_headers(); self.wfile.write(body)

    def ours(self): return self.headers.get("Host") in (f"127.0.0.1:{PORT}", f"ses-calar.localhost:{PORT}")

    def do_GET(self):
        if not self.ours(): return self.reply({}, code=403)
        u = urlparse(self.path)
        try:
            if u.path == "/":
                with open(f"{HERE}/page.html", "rb") as f: return self.reply(f.read(), "text/html; charset=utf-8")
            if u.path == "/icon.png":
                with open(f"{HERE}/icon.png", "rb") as f: return self.reply(f.read(), "image/png")
            if u.path == "/library": return self.reply(library())
            if u.path == "/events": return self.events()
            if u.path == "/audio": return self.audio(parse_qs(u.query).get("id", [""])[0])
            self.reply({}, code=404)
        except (BrokenPipeError, ConnectionResetError): self.close_connection = True

    def do_POST(self):
        n = int(self.headers.get("Content-Length") or 0)
        try: body = json.loads(self.rfile.read(min(n, 200000)) or b"{}")
        except ValueError: body = {}
        if not self.ours() or self.headers.get("Origin") not in (None, f"http://127.0.0.1:{PORT}", f"http://ses-calar.localhost:{PORT}"): return self.reply({}, code=403)
        if self.path == "/heart":
            with lock:
                h = [x for x in load(HEARTS, []) if x != body.get("id")]
                if body.get("on"): h.append(body["id"])
                save(HEARTS, h)
            tell({"hearts": h}); return self.reply(h)
        if self.path == "/note": return self.note(body)
        if self.path == "/said" and body.get("id") and body.get("v") in ("good", "ok", "no", ""):
            with lock:
                d = load(SAID, {})
                if body["v"]: d[body["id"]] = {"v": body["v"], "q": d.get(body["id"], {}).get("q", [])}
                else: d.pop(body["id"], None)
                save(SAID, d)
            tell({"said": d}); return self.reply(d)
        if self.path == "/rename": return self.rename(str(body.get("id") or ""), str(body.get("name") or ""))
        if self.path in ("/delete", "/undelete"): return self.bin(str(body.get("id") or ""), self.path == "/undelete")
        if self.path == "/play": return self.reply({"windows": tell({"play": body.get("id")}, newest=True)})
        self.reply({}, code=404)

    def bin(self, rel, back):  # to the computer's own trash and back; what he said about it stays, so a return is complete
        p = os.path.normpath(f"{ROOT}/{rel}")
        if not p.startswith(ROOT + "/") or os.path.splitext(p)[1].lower() not in TYPES: return self.reply({}, code=404)
        if back:
            r = subprocess.run(["gio", "trash", "--list"], capture_output=True, text=True)
            u = [x.split("\t", 1)[0] for x in r.stdout.splitlines() if x.split("\t", 1)[-1] == p]
            ok = bool(u) and not os.path.exists(p) and subprocess.run(["gio", "trash", "--restore", u[-1]]).returncode == 0
        else: ok = os.path.isfile(p) and subprocess.run(["gio", "trash", p]).returncode == 0
        if not ok: return self.reply({"error": "nothing done"}, code=400)
        tell({"library": 1}); self.reply({"ok": True})

    def rename(self, rel, name):  # the file itself takes his name; heart, verdict and notes go with it
        p, name = os.path.normpath(f"{ROOT}/{rel}"), " ".join(name.replace("/", "-").split()).lstrip(".")[:120].strip()
        ext = os.path.splitext(p)[1]; q = f"{os.path.dirname(p)}/{name}{ext}"
        if not p.startswith(ROOT + "/") or ext.lower() not in TYPES or not os.path.isfile(p) or not name: return self.reply({}, code=400)
        with lock:
            if q != p and os.path.exists(q): return self.reply({"error": "taken"}, code=409)
            os.rename(p, q); a, b = os.path.relpath(p, ROOT), os.path.relpath(q, ROOT)
            if a != b:
                save(HEARTS, [b if x == a else x for x in load(HEARTS, [])])
                d = load(SAID, {}); d.pop(b, None); save(SAID, {b if k == a else k: v for k, v in d.items()})
                save(NOTES, [{**x, "id": b} if x["id"] == a else x for x in load(NOTES, [])])
        tell({"library": 1}); self.reply({"id": b})

    def note(self, b):
        now, text = time.strftime("%Y-%m-%d %H:%M"), str(b.get("text") or "").strip()
        with lock:
            d = load(NOTES, []); one = next((x for x in d if x["n"] == b.get("n")), None)
            if b.get("do") == "add" and b.get("id") and text and b.get("kind") in ("soru", "not", "yap"):
                d.append({"n": max([x["n"] for x in d], default=0) + 1, "id": b["id"], "kind": b["kind"], "text": text,
                          "sec": b.get("sec"), "when": now, "done": False, "answers": []})
            elif one and b.get("do") == "answer" and text:
                one["answers"].append({"text": text, "who": str(b.get("who") or ""), "when": now}); one["done"] = b.get("done", True)
            elif one and b.get("do") == "done": one["done"] = bool(b.get("on"))
            elif one and b.get("do") == "del": d.remove(one)
            else: return self.reply({"error": "nothing done"}, code=400)
            save(NOTES, d)
        tell({"notes": d}); self.reply(d)

    def events(self):
        self.send_response(200); self.send_header("Content-Type", "text/event-stream"); self.send_header("Cache-Control", "no-store")
        self.send_header("Connection", "close"); self.end_headers(); self.close_connection = True
        q = queue.Queue()
        with lock: listeners.append(q)
        try:
            while True:
                try: m = "data: " + json.dumps(q.get(timeout=5), ensure_ascii=False)
                except queue.Empty: m = ": still here"
                self.wfile.write((m + "\n\n").encode()); self.wfile.flush()
        finally:
            with lock: listeners.remove(q)

    def audio(self, rel):
        p = os.path.normpath(f"{ROOT}/{rel}"); kind = TYPES.get(os.path.splitext(p)[1].lower())
        if not p.startswith(ROOT + "/") or not kind or not os.path.isfile(p): return self.reply({}, code=404)
        size = os.path.getsize(p); a, b = 0, size - 1
        m = re.fullmatch(r"bytes=(\d*)-(\d*)", self.headers.get("Range") or "")
        if m and (m[1] or m[2]):
            if m[1]: a, b = int(m[1]), min(int(m[2] or b), b)
            else: a = max(0, size - int(m[2]))
            if a > b:
                self.send_response(416); self.send_header("Content-Range", f"bytes */{size}"); self.send_header("Content-Length", "0")
                return self.end_headers()
        self.send_response(206 if m else 200); self.send_header("Content-Type", kind); self.send_header("Accept-Ranges", "bytes")
        self.send_header("Content-Length", str(b - a + 1)); self.send_header("Cache-Control", "no-cache")
        if m: self.send_header("Content-Range", f"bytes {a}-{b}/{size}")
        self.end_headers()
        with open(p, "rb") as f:
            f.seek(a); left = b - a + 1
            while left > 0 and (c := f.read(min(left, 1 << 18))): self.wfile.write(c); left -= len(c)


if __name__ == "__main__":
    s = ThreadingHTTPServer(("127.0.0.1", PORT), H); s.daemon_threads = True; s.serve_forever()

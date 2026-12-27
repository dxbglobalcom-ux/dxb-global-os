#!/usr/bin/env python3
"""DxB Ses Çalar: shows the voice library folders and the films side by side. Local only. Hearts are kept in HEARTS (ids).
A voice's id is its path under ROOT. Visuals use film/@<project>/<file> under ROOT
or the original film/<Desktop folder>/<file> for existing films."""
import array, hashlib, json, os, queue, re, subprocess, threading, time
from concurrent.futures import ThreadPoolExecutor
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, urlparse

DESK = os.environ.get("SES_DESK") or os.path.expanduser("~/Desktop")  # SES_*: a trial copy, away from his own data
ROOT = f"{DESK}/DxB - Ses Kütüphanesi"
HERE = os.path.dirname(os.path.abspath(__file__))
DATA = os.environ.get("SES_DATA") or os.path.expanduser("~/.local/share/dxb/ses-calar")
HEARTS, LENGTHS = f"{DATA}/hearts.json", f"{DATA}/lengths.json"
SAID = f"{DATA}/said.json"  # what he said about a voice while talking: {id: {v: good|ok|no, q: [{t, w}]}}
TYPES = {".wav": "audio/wav", ".mp3": "audio/mpeg", ".m4a": "audio/mp4", ".ogg": "audio/ogg", ".flac": "audio/flac"}
NOTES = f"{DATA}/notes.json"  # his notes and questions on a voice, and our answers; sessions use notes.py
FILMS = {"DxB Global - Astra": ("Astra", "Gece üç"), "DXB GLOBAL - Gece Üç": ("Opus", "Gece üç"), "DXB GLOBAL - İlk Adım": ("Opus", "İlk Adım")}
MAKERS = ("Astra", "Opus")  # a film named after a maker is that maker's, whichever folder it lies in
# films are grouped by what they show, never by who made them; inside a long story, by its scenes. The first match wins.
SCENES = {"Gece üç": (("Gerçekçi sahneler", r"Sahneler"), ("Robotların çalıştığı ofisler", r"^C[34]\b|Robot"),
                      ("İnsanların çalıştığı bina", r"[Mm]aket"), ("Ekranlı ofisler", r"^(A|B|C2?|D)\b"))}
SEEN = {".mp4": "video/mp4", ".webm": "video/webm", ".mov": "video/quicktime", ".jpg": "image/jpeg", ".png": "image/png"}
COPIES = ("Arşiv - Aynı kayıtların kopyaları", "Diğer kopyalar")
PORT = int(os.environ.get("SES_PORT") or 8199)
HEARTBEAT = 5
lock, listeners = threading.Lock(), []
os.makedirs(f"{DATA}/thumbs", exist_ok=True)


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


def visible(name):
    return bool(name.strip()) and not name.startswith(".") and not re.search(r"[/\\\x00-\x1f\x7f]", name)


def project_path(folder, name):
    if not visible(folder) or folder in COPIES or not visible(name) or os.path.splitext(name)[1].lower() not in SEEN:
        return None
    directory = os.path.join(ROOT, folder)
    path = os.path.join(directory, name)
    if not os.path.isdir(directory) or os.path.islink(directory) or os.path.islink(path):
        return None
    return path  # A trashed file may be absent until it is restored.


def project_folders():
    try:
        with os.scandir(ROOT) as entries:
            return sorted((e.name for e in entries if visible(e.name) and e.name not in COPIES
                           and e.is_dir(follow_symlinks=False)), key=natural)
    except OSError:
        return []


def revision(info):
    return f"{info.st_size}:{info.st_mtime_ns}"


def project_stamp():
    stamp = {}
    for folder in project_folders():
        try:
            with os.scandir(os.path.join(ROOT, folder)) as entries:
                for entry in entries:
                    ext = os.path.splitext(entry.name)[1].lower()
                    if not visible(entry.name) or (ext not in SEEN and ext not in TYPES):
                        continue
                    try:
                        if entry.is_file(follow_symlinks=False):
                            stamp[entry.path] = revision(entry.stat(follow_symlinks=False))
                    except FileNotFoundError:
                        continue
        except OSError:
            continue
    return stamp


def films():
    for folder in project_folders():
        title = re.sub(r"^\d+\s*-\s*", "", folder).strip() or folder
        try: names = os.listdir(os.path.join(ROOT, folder))
        except OSError: continue
        for n in sorted(names, key=natural):
            p = project_path(folder, n)
            if p and os.path.isfile(p):
                author = next((m for m in MAKERS if re.search(rf"\b{m}\b", n)), title)
                yield f"film/@{folder}/{n}", p, title, author
    for d, (maker, job) in FILMS.items():
        try: names = [n for n in os.listdir(f"{DESK}/{d}") if not n.startswith(".") and os.path.splitext(n)[1].lower() in SEEN]
        except OSError: continue
        for n in sorted(names, key=natural):
            who = next((m for m in MAKERS if re.search(rf"\b{m}\b", n)), maker)
            yield f"film/{d}/{n}", f"{DESK}/{d}/{n}", who, job


def place(rel):  # id -> the file itself, or None for anything that is not one of ours
    parts = rel.split("/")
    if parts[0] == "film":
        if len(parts) == 3 and parts[1].startswith("@"):
            return project_path(parts[1][1:], parts[2])
        ok = len(parts) == 3 and parts[1] in FILMS and parts[2] not in ("", ".", "..") and os.path.splitext(parts[2])[1].lower() in SEEN
        return f"{DESK}/{parts[1]}/{parts[2]}" if ok else None
    p = os.path.normpath(f"{ROOT}/{rel}")
    return p if p.startswith(ROOT + "/") and os.path.splitext(p)[1].lower() in TYPES else None


# recordings go to the advertisement they belong to; a voice sample goes to its own kind
VOICES = {"Çanta reklamı": (("Babamın Çantası", r"Babamın Çantası"), ("Ses denemeleri", r"deneme|Breeze"),
                            ("İlk metnin cümleleri", r"Mimar|Defter"), ("Ortam sesi", r"ortam"), ("Elenen kayıtlar", r"elendi"))}
OURS = "DxB tanıtımı"
SHELVES = {("Güncel holding reklamı", "Gece üç"): ("Gece üç", "Okuyuşlar"), ("Güncel holding reklamı", None): (OURS, None),
           ("Önceki reklam denemeleri", None): (OURS, None), ("Diğer ses örnekleri", "Belgesel"): ("Belgesel sesleri", "Seslendirme örneği")}


def shelf(parts):  # the path of a recording -> (heading in the list, sub-heading)
    clean = [re.sub(r"^\d+\s*-\s*", "", x).strip() or x for x in parts[:-1]] or ["Kütüphane"]
    top, sub = clean[0], clean[1] if len(clean) > 1 else None
    name, under = SHELVES.get((top, sub)) or SHELVES.get((top, None)) or (top, None)
    rules = VOICES.get(name, ())
    rank, title = next(((k, t) for k, (t, rule) in enumerate(rules) if re.search(rule, parts[-1])), (99, ""))
    return name, under or sub or title, rank


def scene(job, name):  # (place in the list, heading)
    for k, (title, rule) in enumerate(SCENES.get(job, ())):
        if re.search(rule, name): return k, title
    return 99, ""


def thumb(p):  # one still of a film, made once and kept
    out = f"{DATA}/thumbs/{hashlib.sha1(f'{p}|{revision(os.stat(p))}'.encode()).hexdigest()[:20]}.jpg"
    if not os.path.isfile(out):
        t = [] if os.path.splitext(p)[1].lower() in (".jpg", ".png") else ["-ss", str(length(p) * .4)]
        tmp = f"{out}.{threading.get_ident()}.jpg"
        subprocess.run(["ffmpeg", "-v", "error", "-y", *t, "-i", p, "-frames:v", "1", "-vf", "scale=640:-2", "-q:v", "3", tmp], timeout=60)
        os.replace(tmp, out)
    with open(out, "rb") as f: return f.read()


def peaks(p, n=260):  # the shape of a film's sound, for the wave on top
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-vn", "-ac", "1", "-ar", "8000", "-f", "s16le", "-"], capture_output=True, timeout=60).stdout
    d = array.array("h", raw[:len(raw) // 2 * 2]); k = max(1, len(d) // n); v = [max(map(abs, d[i * k:(i + 1) * k]), default=0) for i in range(n)]
    top = max(v) or 1
    return [round(x / top, 3) for x in v] if d else []


def length(p):
    r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p],
                       capture_output=True, text=True)
    try: return round(float(r.stdout), 2)
    except ValueError: return 0


def library():
    with lock:
        known, voices, seen = load(LENGTHS, {}), list(walk(ROOT)), list(films())
        files = {}
        for p in voices + [p for _, p, _, _ in seen]:
            try: files[p] = os.stat(p)
            except OSError: continue
        key = {p: f"{os.path.relpath(p, ROOT)}|{revision(info)}" for p, info in files.items()}
        new = [p for p in files if key[p] not in known]
        if new:
            with ThreadPoolExecutor(8) as ex: known.update(zip((key[p] for p in new), ex.map(length, new)))
        if new or len(known) != len(files): save(LENGTHS, {key[p]: known[key[p]] for p in files})
        out = {}
        for p in voices:
            if p not in files: continue
            rel = os.path.relpath(p, ROOT); parts = rel.split("/")
            name, sub, rank = shelf(parts)
            out.setdefault(name, []).append((rank, {"id": rel, "name": os.path.splitext(parts[-1])[0], "sub": sub,
                                                    "sec": known[key[p]], "rev": revision(files[p])}))
        out = {k: [i for _, i in sorted(v, key=lambda x: x[0])] for k, v in out.items()}
        projects, by = {}, {}
        for i, p, who, job in seen:
            if p not in files: continue
            n, ext = os.path.splitext(os.path.basename(p))
            group = projects.setdefault(i.split("/")[1], {"name": who, "items": []})["items"] if i.startswith("film/@") else by.setdefault(job, [])
            still, own = ext.lower() in (".jpg", ".png"), i.startswith("film/@")
            group.append({"id": i, "name": n, "sub": "" if own or still else scene(job, n)[1], "by": who if who in MAKERS else "", "sec": known[key[p]],
                          "film": "resim" if still else "film",
                          "at": files[p].st_mtime_ns // 1_000_000_000, "rev": revision(files[p])})
        for job, v in by.items(): v.sort(key=lambda x: (x["film"] == "resim", scene(job, x["name"])[0], -x["at"]))
        groups = list(projects.values()) + [{"name": k, "items": v} for k, v in by.items() if v]
        return {"films": groups, "folders": [{"name": k, "items": v} for k, v in out.items()], "hearts": load(HEARTS, []), "said": load(SAID, {}), "notes": load(NOTES, [])}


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
            one = parse_qs(u.query).get("id", [""])[0]
            if u.path in ("/audio", "/film"): return self.audio(one)
            if u.path in ("/thumb", "/peaks") and one.startswith("film/") and (p := place(one)) and os.path.isfile(p):
                try: return self.reply(thumb(p), "image/jpeg") if u.path == "/thumb" else self.reply(peaks(p))
                except (OSError, subprocess.SubprocessError): return self.reply({}, code=500)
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
        p = place(rel)
        if not p: return self.reply({}, code=404)
        if back:
            r = subprocess.run(["gio", "trash", "--list"], capture_output=True, text=True)
            u = [x.split("\t", 1)[0] for x in r.stdout.splitlines() if x.split("\t", 1)[-1] == p]
            ok = bool(u) and not os.path.exists(p) and subprocess.run(["gio", "trash", "--restore", u[-1]]).returncode == 0
        else: ok = os.path.isfile(p) and subprocess.run(["gio", "trash", p]).returncode == 0
        if not ok: return self.reply({"error": "nothing done"}, code=400)
        tell({"library": 1}); self.reply({"ok": True})

    def rename(self, rel, name):  # the file itself takes his name; heart, verdict and notes go with it
        p, name = place(rel), " ".join(name.replace("/", "-").split()).lstrip(".")[:120].strip()
        if not p or not os.path.isfile(p) or not name or (rel.startswith("film/@") and not visible(name)):
            return self.reply({}, code=400)
        ext = os.path.splitext(p)[1]; q = f"{os.path.dirname(p)}/{name}{ext}"
        with lock:
            if q != p and os.path.exists(q): return self.reply({"error": "taken"}, code=409)
            os.rename(p, q); a, b = rel if rel.startswith("film/") else os.path.relpath(p, ROOT), os.path.relpath(q, ROOT)
            if rel.startswith("film/"): b = f"{rel.rsplit('/', 1)[0]}/{name}{ext}"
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
        announced = previous = project_stamp()
        q.put({"library": 1})
        with lock: listeners.append(q)
        try:
            while True:
                try: m = "data: " + json.dumps(q.get(timeout=HEARTBEAT), ensure_ascii=False)
                except queue.Empty:
                    current = project_stamp()
                    if current == previous and current != announced:
                        announced = current
                        m = 'data: {"library": 1}'
                    else:
                        m = ": still here"
                    previous = current
                self.wfile.write((m + "\n\n").encode()); self.wfile.flush()
        finally:
            with lock: listeners.remove(q)

    def audio(self, rel):
        p = place(rel)
        if not p or not os.path.isfile(p): return self.reply({}, code=404)
        kind = {**TYPES, **SEEN}[os.path.splitext(p)[1].lower()]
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

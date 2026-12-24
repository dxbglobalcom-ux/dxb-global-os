#!/usr/bin/env python3
"""The test page of the five-task bench, and the record of what happened on it.

usage: bench_page.py <port> <events.jsonl>
Serves one page on 127.0.0.1:<port>: a form (name, city, a Send button) above a long text.
Every event the page sees is appended to <events.jsonl>: field values as they change,
a submit, the window gaining focus, the scroll reaching the bottom.
Nothing leaves the machine.
"""
import json
import sys
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

PAGE = """<!doctype html>
<html lang="tr"><head><meta charset="utf-8"><title>DxB deneme sayfası</title>
<style>
 body{font:20px/1.5 system-ui;margin:40px auto;max-width:820px;color:#111}
 label{display:block;margin:18px 0 6px;font-weight:600}
 input{font:inherit;padding:10px 12px;width:100%;box-sizing:border-box;border:2px solid #555;border-radius:8px}
 button{font:inherit;margin-top:22px;padding:12px 28px;border:0;border-radius:8px;background:#1b4fd8;color:#fff}
 p{margin:26px 0}
 #son{margin:60px 0;padding:24px;background:#e8f5e9;border-radius:8px;font-weight:700}
</style></head><body>
<h1>DxB deneme sayfası</h1>
<form id="f">
 <label for="ad">Ad Soyad</label><input id="ad" name="ad" autocomplete="off">
 <label for="sehir">Şehir</label><input id="sehir" name="sehir" autocomplete="off">
 <button id="gonder" type="submit">Gönder</button>
</form>
<div id="uzun"></div>
<div id="son">Sayfanın sonu</div>
<script>
 const send = (kind, data) => fetch('/event', {method:'POST', body: JSON.stringify({kind, ...data})});
 const uzun = document.getElementById('uzun');
 for (let i = 1; i <= 60; i++) { const p = document.createElement('p'); p.textContent = i + '. satır — bu yazı yalnız sayfayı uzatmak için burada.'; uzun.appendChild(p); }
 for (const id of ['ad','sehir']) document.getElementById(id).addEventListener('input', e => send('field', {id, value: e.target.value}));
 document.getElementById('f').addEventListener('submit', e => { e.preventDefault(); send('submit', {ad: ad.value, sehir: sehir.value}); document.getElementById('gonder').textContent = 'Gönderildi'; });
 window.addEventListener('focus', () => send('focus', {}));
 let bottom = false;
 window.addEventListener('scroll', () => { if (!bottom && innerHeight + scrollY >= document.body.scrollHeight - 4) { bottom = true; send('bottom', {}); } });
 send('loaded', {});
</script></body></html>
"""


def main():
    port, log_path = int(sys.argv[1]), sys.argv[2]

    class Handler(BaseHTTPRequestHandler):
        def log_message(self, *args):
            pass

        def do_GET(self):
            body = PAGE.encode("utf-8")
            self.send_response(200)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.send_header("Content-Length", str(len(body)))
            self.send_header("Cache-Control", "no-store")
            self.end_headers()
            self.wfile.write(body)

        def do_POST(self):
            raw = self.rfile.read(int(self.headers.get("Content-Length") or 0))
            try:
                event = json.loads(raw)
            except Exception:
                event = {"kind": "bad", "raw": raw.decode("utf-8", "replace")[:200]}
            event["t"] = round(time.time(), 3)
            with open(log_path, "a", encoding="utf-8") as fh:
                fh.write(json.dumps(event, ensure_ascii=False) + "\n")
            self.send_response(204)
            self.end_headers()

    ThreadingHTTPServer(("127.0.0.1", port), Handler).serve_forever()


if __name__ == "__main__":
    main()

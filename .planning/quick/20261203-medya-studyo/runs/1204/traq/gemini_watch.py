#!/usr/bin/env python3
"""Second eye in motion: send a short clip inline to the Gemini API sampled at fps 10 and print its answer.
Key: GEMINI_API_KEY from ~/.config/dxb/.env.daemon (never printed). Retries 503; falls back to an older flash.
Usage: gemini_watch.py VIDEO.mp4 QUESTION_FILE
"""
import base64, json, sys, time, urllib.request, urllib.error
from pathlib import Path

key = next(l.split("=", 1)[1].strip().strip('"') for l in Path.home().joinpath(".config/dxb/.env.daemon").read_text().splitlines()
           if l.startswith("GEMINI_API_KEY="))
video, question = Path(sys.argv[1]).read_bytes(), Path(sys.argv[2]).read_text()
body = {"contents": [{"parts": [
    {"inline_data": {"mime_type": "video/mp4", "data": base64.b64encode(video).decode()}, "video_metadata": {"fps": 10}},
    {"text": question}]}]}
for model in ("gemini-3.8-flash", "gemini-3.6-flash"):
    for attempt in range(4):
        req = urllib.request.Request(f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent",
                                     data=json.dumps(body).encode(), method="POST",
                                     headers={"Content-Type": "application/json", "x-goog-api-key": key})
        try:
            with urllib.request.urlopen(req, timeout=300) as r:
                out = json.load(r)
            print(f"[model {model}]")
            print("".join(p.get("text", "") for p in out["candidates"][0]["content"]["parts"]))
            sys.exit(0)
        except urllib.error.HTTPError as e:
            print(f"[{model} HTTP {e.code}] {e.read()[:300]!r}", file=sys.stderr)
            if e.code not in (429, 500, 503):
                break
            time.sleep(15 * (attempt + 1))
sys.exit(1)

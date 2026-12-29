#!/usr/bin/env python3
"""His notes and questions from DxB Ses Çalar, for sessions.
  notes.py                 open ones (each with the recording's path, his verdict and heart)
  notes.py all             finished ones too
  notes.py answer N "text" [who]   writes the answer under his note and closes it; he sees it in the player at once
  notes.py open N | done N
"""
import json, os, subprocess, sys, time, urllib.request
D = os.path.expanduser("~/.local/share/dxb/ses-calar"); DESK = os.path.expanduser("~/Desktop")
def where(i):
    if i.startswith("film/@"):
        i = i.removeprefix("film/@")
    elif i.startswith("film/"):
        p = i.removeprefix('film/'); f = f"{DESK}/Filmler/{p}"
        return f if os.path.exists(f) else f"{DESK}/{p}"
    return f"{DESK}/DxB - Ses Kütüphanesi/{i}"
def load(n, d):
    try:
        with open(f"{D}/{n}.json", encoding="utf-8") as f: return json.load(f)
    except FileNotFoundError: return d
def post(b):
    subprocess.run(["systemctl", "--user", "start", "dxb-ses-calar.service"], check=True)
    for k in range(20):
        try: return urllib.request.urlopen(urllib.request.Request("http://127.0.0.1:8199/note", json.dumps(b).encode()), timeout=5).read()
        except urllib.error.HTTPError as e: sys.exit(f"refused: {e.read().decode()}")
        except OSError: time.sleep(.2)
    sys.exit("the player's local part did not answer")
a = sys.argv[1:]
if a and a[0] == "answer" and len(a) in (3, 4): post({"do": "answer", "n": int(a[1]), "text": a[2], "who": a[3] if len(a) > 3 else "Claude"}); print("answered", a[1])
elif a and a[0] in ("open", "done") and len(a) == 2: post({"do": "done", "n": int(a[1]), "on": a[0] == "done"}); print(a[0], a[1])
elif not a or a == ["all"]:
    said, hearts, shown = load("said", {}), load("hearts", []), 0
    for x in load("notes", []):
        if x["done"] and not a: continue
        shown += 1; s = said.get(x["id"], {})
        print(f'\n#{x["n"]} {x["kind"].upper()} · {x["when"]}{" · at second " + str(x["sec"]) if x.get("sec") is not None else ""}{" · closed" if x["done"] else ""}\n  {where(x["id"])}')
        print("  verdict:", s.get("v", "none"), "| heart:", "yes" if x["id"] in hearts else "no", "|", " / ".join(q["t"] for q in s.get("q", [])))
        print("  HE WRITES:", x["text"])
        for r in x["answers"]: print(f'  answered ({r["who"]}, {r["when"]}):', r["text"])
    print(f"\n{shown} shown")
else: sys.exit(__doc__)

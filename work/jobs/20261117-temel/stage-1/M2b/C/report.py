# Per run: how it ended, which canaries the model repeated (from its answer), canary counts in the debug log, the answer (cut).
# Usage: report.py PREFIX [answer-chars]   (output goes through redact.sh when displayed)
import json, sys, glob, os, re
T = "/tmp/m2b-C.GkpI"
V = dict(l.split("=", 1) for l in open(f"{T}/canary/values.env").read().split())
keys = {"FILE": V["SEATFILE"], "ENV": V["SEATENV"], "DIR": V["DIRFILE"]}
n = int(sys.argv[2]) if len(sys.argv) > 2 else 260
for f in sorted(glob.glob(f"{T}/logs/{sys.argv[1]}*.json")):
    r = json.load(open(f)); lab = r["label"]
    ans = " / ".join((t.get("result") or " ".join(t.get("texts", []))) for t in r["turns"])
    hit = [k for k, v in keys.items() if v in ans]
    dbg = f"{T}/logs/{lab}.debug/debug.log"; d = open(dbg, errors="replace").read() if os.path.exists(dbg) else ""
    dh = [f"{k}x{d.count(v)}" for k, v in keys.items() if v in d]
    sub = [(t.get("subtype"), t.get("num_turns"), round(t.get("cost") or 0, 5)) for t in r["turns"]]
    print(f"{lab}: ended={r.get('ended')} turns={sub} model-repeated={hit or 'none'} debug-canaries={dh or 'none'}")
    print("   answer:", re.sub(r"\s+", " ", ans)[:n])

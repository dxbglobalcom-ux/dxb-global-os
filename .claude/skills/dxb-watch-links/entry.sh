#!/usr/bin/env bash
# entry.sh <ledger-id> [<ledger-id> …]  — his rulings whole, from the approvals ledger, in ONE call.
#   records.sh shows each matching entry by its id in brackets and a short cut of it; this prints the
#   entries themselves: date, what, his words (verbatim), conditions, and every other field as it stands.
#   An id that is not in the ledger is said so, with the ids that hold the given text (up to 8).
#   The ledger is one JSON object keyed by id: nobody has to write code to walk it.
set -u
[ "$#" -ge 1 ] || { echo "usage: entry.sh <ledger-id> [<ledger-id> …]"; exit 2; }
python3 -I - "/home/dxb/DxB Global OS/ceo/ceo-approvals.json" "$@" <<'EOF'
import json, sys
led = json.load(open(sys.argv[1]))
for want in sys.argv[2:]:
    v = led.get(want)
    if not isinstance(v, dict):
        near = [k for k in led if want.lower() in k.lower() and isinstance(led[k], dict)][:8]
        print(f"NO ENTRY {want}" + (" · ids that hold it: " + ", ".join(near) if near else ""))
        continue
    print(f"[{want}]")
    for k, x in v.items():
        print(f"  {k}: {x if isinstance(x, str) else json.dumps(x, ensure_ascii=False)}")
EOF

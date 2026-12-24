#!/usr/bin/env bash
# LISTENING_ROUND=ROUND arrived.sh NAME : a service's files, put under turns/NAME/ by hand, become a candidate like the others (see README.md)
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd); bench=$HOME/.local/share/dxb/voice-bench-20261224; python=$bench/round2/venv/harness/bin/python
export PYTHONDONTWRITEBYTECODE=1
round=$("$python" "$here/paths.py")  # refuses a round that is over
[ -f "$round/turns/$1/about.json" ] || { echo "write $round/turns/$1/about.json first (README.md)"; exit 1; }
for file in "$round/turns/$1"/*/a[0-9].*; do
  [ -f "${file%.*}-1.wav" ] || ffmpeg -loglevel error -n -i "$file" -ac 1 "${file%.*}-1.wav" </dev/null
done
bash "$bench/bin/asr.sh" "$here/hear.py" "$1"
"$python" "$here/assemble.py" "$1"

#!/usr/bin/env bash
# arrived.sh NAME : a service's files, put under turns/NAME/ by hand, become a candidate like the others (see README.md)
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd); bench=$HOME/.local/share/dxb/voice-bench-20261224; round=$bench/round2
export PYTHONDONTWRITEBYTECODE=1
[ -f "$round/turns/$1/about.json" ] || { echo "write $round/turns/$1/about.json first (README.md)"; exit 1; }
for file in "$round/turns/$1"/*/a[0-9].*; do
  ffmpeg -loglevel error -y -i "$file" -ac 1 "${file%.*}-1.wav" </dev/null
done
bash "$bench/bin/asr.sh" "$here/hear.py" "$1"
"$round/venv/harness/bin/python" "$here/assemble.py" "$1"

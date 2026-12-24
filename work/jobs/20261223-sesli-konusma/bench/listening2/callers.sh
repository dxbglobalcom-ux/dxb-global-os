#!/usr/bin/env bash
# callers.sh : the caller's lines of exchanges.json as callers/SCRIPT/LINE.wav (edge-tts, a woman; the same for every candidate)
set -euo pipefail
here=$(dirname "$0"); out=$HOME/.local/share/dxb/voice-bench-20261224/round2/callers
python3 -c '
import json, sys
for script, exchange in json.load(open(sys.argv[1])).items():
    for turn in exchange["turns"]:
        if turn["who"] == "caller":
            print(script, turn["id"], exchange["caller_voice"], turn["text"], sep="\t")' "$here/exchanges.json" |
while IFS=$'\t' read -r script line voice text; do
  mkdir -p "$out/$script"
  [ -f "$out/$script/$line.wav" ] && continue
  for _ in 1 2 3; do edge-tts -v "$voice" -t "$text" --write-media "$out/$script/$line.mp3" </dev/null && break; sleep 3; done
  ffmpeg -loglevel error -y -i "$out/$script/$line.mp3" -ar 48000 -ac 1 -af \
    "silenceremove=start_periods=1:start_threshold=-45dB:detection=rms,areverse,silenceremove=start_periods=1:start_threshold=-45dB:detection=rms,areverse" \
    "$out/$script/$line.wav" </dev/null
done

#!/bin/bash
# Runs runner.mjs once per line of a JSONL file of configs, N at a time. Usage: batch.sh FILE.jsonl [N]
C="/home/dxb/DxB Global OS/work/jobs/20261117-temel/stage-1/M2b/C"
echo 100 > /proc/self/oom_score_adj
N=${2:-4}
while IFS= read -r line; do
  [ -z "$line" ] && continue
  while [ "$(jobs -rp | wc -l)" -ge "$N" ]; do sleep 0.3; done
  ( timeout 200 node "$C/runner.mjs" "$line" > /tmp/m2b-C.GkpI/logs/$(python3 -I -c 'import json,sys;print(json.loads(sys.argv[1])["label"])' "$line").out 2>&1 ) &
done < "$1"
wait
echo batch done

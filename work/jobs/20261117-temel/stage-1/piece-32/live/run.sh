#!/usr/bin/env bash
# The live try, whole: run.sh <a picture made by photo.py>. Receipts beside LIVE.md.
H="$(dirname "$(readlink -f "$0")")"; E="$H/../evidence"
echo 100 > /proc/self/oom_score_adj 2>/dev/null
timeout 200 node "$H/live.ts" form "$E/live-form.json"; timeout 600 node "$H/live.ts" site "$E/live-site.json" "$1"
timeout 200 "$H/kill.sh" "$E/live-hold.json" "$E/live-kill.out"

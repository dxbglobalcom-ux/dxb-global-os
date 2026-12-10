#!/bin/bash
# After the audits, the corrected files and module present. The lead's run before the lock commit: every test file of every directory the two files reach, and the clock's own,
# on the working tree with the two schema files and the module present. One file per run, its output kept.
set -u
echo 100 > /proc/self/oom_score_adj 2>/dev/null
R="/home/dxb/DxB Global OS"; O="$R/.planning/quick/20261117-temel/stage-0/piece-10/evidence/lead-run-2"
cd "$R" || exit 1
red=0
for d in roles outside snapshot upgrade separation liveness broadcast clock; do
  for f in foundation/tests/$d/*.test.ts; do
    out="$O/$d--$(basename "$f" .test.ts).out"
    pnpm -s foundation:test "$f" > "$out" 2>&1; code=$?
    [ $code -eq 0 ] || red=$((red+1))
    echo "$d/$(basename "$f") exit=$code $(grep -E '^\s+Tests ' "$out" | tr -s ' ') $(grep -E '^\s+Duration' "$out" | awk '{print $2}')"
  done
done
echo "LEAD_RUN red=$red rev=$(git rev-parse --short HEAD) $(node foundation/bench/src/cli.ts status 2>&1 | tail -1)"

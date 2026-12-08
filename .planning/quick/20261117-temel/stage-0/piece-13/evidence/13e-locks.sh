#!/bin/bash
# Part 13e, first half (SPEC §9.7): after the fixes are committed, every standing lock made again once, and piece
# 13's own lock made for the first time over its two directories — written into the working tree, nothing staged,
# nothing committed: the lead reads what was added and removed, then commits the eleven together and piece 13 alone.
# One background command; the lead's outside sidecar beside it.
echo 100 > /proc/self/oom_score_adj 2>/dev/null
R="/home/dxb/DxB Global OS"; E="$R/.planning/quick/20261117-temel/stage-0/piece-13/evidence"
cd "$R" || exit 1
S="$HOME/.local/state/dxb/foundation-bench-sidecar/13e-locks-$(date -u +%Y%m%d-%H%M%S)"
bash "$E/timeout-sidecar.sh" "$S" $$ > "$S.sidecar.out" 2>&1 &
echo "== HEAD $(git rev-parse HEAD) $(date -Is)" | tee "$E/13e-lock-all.log"
for n in 1 2 3 4 5 6 7 8 9 10 11; do
  pnpm -s foundation:lock "piece-$n" >> "$E/13e-lock-all.log" 2>&1; code=$?
  echo "== lock piece-$n exit=$code $(date +%T)" | tee -a "$E/13e-lock-all.log"
  [ "$code" = 0 ] || { echo "LOCK FAILED piece-$n"; tail -25 "$E/13e-lock-all.log" | cut -c1-240; pnpm -s foundation:instance status; exit 1; }
done
pnpm -s foundation:lock piece-13 foundation/tests/auditor foundation/tests/bench-command >> "$E/13e-lock-all.log" 2>&1; code=$?
echo "== lock piece-13 exit=$code $(date +%T)" | tee -a "$E/13e-lock-all.log"
grep -E "^(LOCK_WRITTEN|LOCK_REFUSED|REMADE)" "$E/13e-lock-all.log" | cut -c1-200
echo "removed=$(grep -cE "^(DIRS|CASE|PROTECTED|SCRIPT) removed" "$E/13e-lock-all.log") cases-added=$(grep -c '^CASE added' "$E/13e-lock-all.log")"
grep -E "^(DIRS|PROTECTED|SCRIPT) (added|changed|removed)" "$E/13e-lock-all.log" | sort | uniq -c | sort -rn | cut -c1-170 | head -60
grep -E "timeout expired|CONNECT_STOPPED" "$E/13e-lock-all.log" | cut -c1-300 | head
git status --short -- foundation/locks
echo "== ended $(date -Is) $(pnpm -s foundation:instance status | tail -1)  sidecar: $S sockets=$(wc -l < "$S/sockets.log" 2>/dev/null)"

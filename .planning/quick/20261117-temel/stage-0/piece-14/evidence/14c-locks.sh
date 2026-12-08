#!/bin/bash
# Part 14c (piece 14 SPEC §6.8): after the audit's fixes are committed, every standing lock made again once (the lock
# tool is a protected path of each) — pieces 1 to 11 and 13, written into the working tree, nothing staged, nothing
# committed: the lead reads what each lock added and removed, then commits the twelve lock files alone.
# One background command; the lead's outside sidecar beside it; the four ports held by the lead's holder.
echo 100 > /proc/self/oom_score_adj 2>/dev/null
R="/home/dxb/DxB Global OS"; E="$R/.planning/quick/20261117-temel/stage-0/piece-14/evidence"
cd "$R" || exit 1
S="$HOME/.local/state/dxb/foundation-bench-sidecar/14c-locks-$(date -u +%Y%m%d-%H%M%S)"
bash "$R/.planning/quick/20261117-temel/stage-0/piece-13/evidence/timeout-sidecar.sh" "$S" $$ > "$S.sidecar.out" 2>&1 &
echo "== HEAD $(git rev-parse HEAD) $(date -Is)" | tee "$E/14c-lock-all.log"
for n in 1 2 3 4 5 6 7 8 9 10 11; do
  pnpm -s foundation:lock "piece-$n" >> "$E/14c-lock-all.log" 2>&1; code=$?
  echo "== lock piece-$n exit=$code $(date +%T)" | tee -a "$E/14c-lock-all.log"
  [ "$code" = 0 ] || { echo "LOCK FAILED piece-$n"; tail -25 "$E/14c-lock-all.log" | cut -c1-240; pnpm -s foundation:instance status; exit 1; }
done
pnpm -s foundation:lock piece-13 foundation/tests/auditor foundation/tests/bench-command >> "$E/14c-lock-all.log" 2>&1; code=$?
echo "== lock piece-13 exit=$code $(date +%T)" | tee -a "$E/14c-lock-all.log"
grep -E "^(LOCK_WRITTEN|LOCK_REFUSED|REMADE)" "$E/14c-lock-all.log" | cut -c1-200
echo "removed=$(grep -cE "^(DIRS|CASE|PROTECTED|SCRIPT) removed" "$E/14c-lock-all.log") cases-added=$(grep -c '^CASE added' "$E/14c-lock-all.log")"
grep -E "^(DIRS|PROTECTED|SCRIPT) (added|changed|removed)" "$E/14c-lock-all.log" | sort | uniq -c | sort -rn | cut -c1-170 | head -60
grep -E "timeout expired|CONNECT_STOPPED" "$E/14c-lock-all.log" | cut -c1-300 | head
git status --short -- foundation/locks
echo "== ended $(date -Is) $(pnpm -s foundation:instance status | tail -1)  sidecar: $S sockets=$(wc -l < "$S/sockets.log" 2>/dev/null)"

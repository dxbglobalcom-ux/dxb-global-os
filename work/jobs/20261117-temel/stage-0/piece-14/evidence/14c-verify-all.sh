#!/bin/bash
# Part 14c, second half (piece 14 SPEC §6.8): every lock judged at the revision that holds them all — each piece by
# its own extracted judge, alone in a clean copy of that revision. One background command; the lead's outside sidecar
# beside it; the four ports held by the lead's holder. HEAD must not move while it runs.
echo 100 > /proc/self/oom_score_adj 2>/dev/null
R="/home/dxb/DxB Global OS"; E="$R/.planning/quick/20261117-temel/stage-0/piece-14/evidence"
cd "$R" || exit 1
S="$HOME/.local/state/dxb/foundation-bench-sidecar/14c-verify-all-$(date -u +%Y%m%d-%H%M%S)"
bash "$R/.planning/quick/20261117-temel/stage-0/piece-13/evidence/timeout-sidecar.sh" "$S" $$ > "$S.sidecar.out" 2>&1 &
H="$(git rev-parse HEAD)"
echo "== HEAD $H $(date -Is) keeper: $(ps -eo pid,args | grep -c '[p]ort-keeper.py$')"
pnpm -s foundation:verify --all --rev HEAD > "$E/14c-verify-all.out" 2> "$E/14c-verify-all.err"; echo "verify --all exit=$?"
grep -E "^(JUDGE|LOCK_|LOCKS_|NOTE|OFFENCE|piece-listed-twice|lock-owed|lock-unlisted|lock-disowned|test-unlocked)" "$E/14c-verify-all.out" | cut -c1-260 | head -80
grep -hE "timeout expired|CONNECT_STOPPED" "$E/14c-verify-all.out" "$E/14c-verify-all.err" | cut -c1-300 | head
tail -3 "$E/14c-verify-all.out" | cut -c1-260
echo "== ended $(date -Is) HEAD now $(git rev-parse HEAD) $(pnpm -s foundation:instance status | tail -1)  sidecar: $S sockets=$(wc -l < "$S/sockets.log" 2>/dev/null) db=$(wc -l < "$S/db.log" 2>/dev/null)"

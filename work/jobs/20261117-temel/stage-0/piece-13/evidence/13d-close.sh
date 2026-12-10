#!/bin/bash
# Part 13d, after the code is committed (SPEC §8.8 step 4): every lock made again once and committed alone when
# nothing was removed from any; then the command's proof alone, then the command's whole — its own first run.
# One background command, one waking of the lead. Until 13e the whole is expected to end red at `locks`, owed=1.
echo 100 > /proc/self/oom_score_adj 2>/dev/null
R="/home/dxb/DxB Global OS"; E="$R/.planning/quick/20261117-temel/stage-0/piece-13/evidence"
cd "$R" || exit 1
echo "== HEAD $(git rev-parse HEAD) $(date -Is)" | tee "$E/13d-lock-all.log"
: > "$E/13d-green-with-the-code.log"
for f in the-proof-on-a-real-instance a-failed-proof-on-a-real-instance a-stopped-proof-on-a-real-instance; do
  pnpm exec vitest run --config foundation/tests/vitest.config.ts "foundation/tests/bench-command/$f.test.ts" >> "$E/13d-green-with-the-code.log" 2>&1; code=$?
  echo "$f exit=$code"
  [ "$code" = 0 ] || { echo "STOPPED: a real-instance file of the command is red — nothing is locked"; tail -30 "$E/13d-green-with-the-code.log" | cut -c1-200; pnpm -s foundation:instance status; exit 1; }
done
grep -E "^\s*(Test Files|Tests)\s" "$E/13d-green-with-the-code.log"
for n in 1 2 3 4 5 6 7 8 9 10 11; do
  pnpm -s foundation:lock "piece-$n" >> "$E/13d-lock-all.log" 2>&1; code=$?
  echo "== lock piece-$n exit=$code" >> "$E/13d-lock-all.log"
  [ "$code" = 0 ] || { echo "LOCK FAILED piece-$n"; tail -5 "$E/13d-lock-all.log"; exit 1; }
done
grep -E "^LOCK_WRITTEN" "$E/13d-lock-all.log"
removed=$(grep -cE "^(DIRS|CASE|PROTECTED|SCRIPT) removed" "$E/13d-lock-all.log")
echo "removed=$removed"; grep -E "^(DIRS|PROTECTED|SCRIPT) (added|changed)" "$E/13d-lock-all.log" | sort | uniq -c | sort -rn | cut -c1-160
echo "cases added: $(grep -c '^CASE added' "$E/13d-lock-all.log")"
[ "$removed" = 0 ] || { echo "STOPPED: something was removed from a lock — the lead reads before any commit"; grep -E " removed " "$E/13d-lock-all.log" | cut -c1-200; exit 1; }
git add foundation/locks/piece-1.json foundation/locks/piece-2.json foundation/locks/piece-3.json foundation/locks/piece-4.json foundation/locks/piece-5.json foundation/locks/piece-6.json foundation/locks/piece-7.json foundation/locks/piece-8.json foundation/locks/piece-9.json foundation/locks/piece-10.json foundation/locks/piece-11.json
GRAPHIFY_SKIP_HOOK=1 git commit -q -m "test(B85 temel stage 0, piece 13d): the locks follow the bench command's new place

Every lock made again once from the index, without --anew: the root script foundation:bench moved to the
command's own package (SPEC §8.1). Nothing removed from any (the script stops before this commit otherwise).
The difference is kept in piece-13/evidence/13d-lock-all.log.

Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01B1e4Gj5NTJzKcbcgqQKXQf" -- foundation/locks > /dev/null 2>&1 || { echo "COMMIT FAILED"; exit 1; }
echo "== locks at $(git rev-parse HEAD): $(git show --stat --format= HEAD | tail -1)"
echo "== the proof alone $(date -Is)"
pnpm -s foundation:bench --only proof > "$E/13d-bench-proof.out" 2> "$E/13d-bench-proof.err"; echo "proof exit=$?"
cut -c1-200 "$E/13d-bench-proof.out"
echo "== the whole $(date -Is)"
pnpm -s foundation:bench > "$E/13d-bench-whole.out" 2> "$E/13d-bench-whole.err"; echo "whole exit=$?"
cut -c1-220 "$E/13d-bench-whole.out"
echo "== ended $(date -Is)"; pnpm -s foundation:instance status

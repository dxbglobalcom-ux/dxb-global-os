#!/bin/bash
# Part 13b, after the code is committed: every lock made again once, committed alone when nothing was removed from
# any, then the typecheck and every lock at that commit. One background command, one waking of the lead.
echo 100 > /proc/self/oom_score_adj 2>/dev/null
R="/home/dxb/DxB Global OS"; E="$R/.planning/quick/20261117-temel/stage-0/piece-13/evidence"
cd "$R" || exit 1
echo "== HEAD $(git rev-parse HEAD)" > "$E/13b-lock-all.log"
for n in 1 2 3 4 5 6 7 8 9 10 11; do
  pnpm -s foundation:lock "piece-$n" >> "$E/13b-lock-all.log" 2>&1; code=$?
  echo "== lock piece-$n exit=$code" >> "$E/13b-lock-all.log"
  [ "$code" = 0 ] || { echo "LOCK FAILED piece-$n"; tail -5 "$E/13b-lock-all.log"; exit 1; }
done
grep -E "^LOCK_WRITTEN" "$E/13b-lock-all.log"
removed=$(grep -cE "^(DIRS|CASE|PROTECTED|SCRIPT) removed" "$E/13b-lock-all.log")
echo "removed=$removed"; grep -E "^(DIRS|PROTECTED|SCRIPT) (added|changed)" "$E/13b-lock-all.log" | sort | uniq -c | sort -rn | cut -c1-160
echo "cases added: $(grep -c '^CASE added' "$E/13b-lock-all.log")"
[ "$removed" = 0 ] || { echo "STOPPED: something was removed from a lock — the lead reads before any commit"; grep -E " removed " "$E/13b-lock-all.log" | cut -c1-200; exit 1; }
git add foundation/locks/piece-1.json foundation/locks/piece-2.json foundation/locks/piece-3.json foundation/locks/piece-4.json foundation/locks/piece-5.json foundation/locks/piece-6.json foundation/locks/piece-7.json foundation/locks/piece-8.json foundation/locks/piece-9.json foundation/locks/piece-10.json foundation/locks/piece-11.json
GRAPHIFY_SKIP_HOOK=1 git commit -q -m "test(temel stage 0, piece 13b): the locks follow the checked cleanup and the planted-variable cases

Every lock made again once from the index, without --anew; nothing removed from any (the script stops before this
commit otherwise). The lead reads the difference kept in piece-13/evidence/13b-lock-all.log.

Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01B1e4GgzdtUrC4Y8V8s264a" -- foundation/locks > /dev/null 2>&1 || { echo "COMMIT FAILED"; exit 1; }
echo "== locks at $(git rev-parse HEAD): $(git show --stat --format= HEAD | tail -1)"
pnpm -s foundation:typecheck; echo "typecheck exit=$?"
pnpm -s foundation:verify --all --rev HEAD > "$E/13b-verify-all.log" 2>&1; echo "verify --all exit=$?"
grep -E "^(NOTE lock-remade|OFFENCE|LOCK_GREEN|LOCK_RED|LOCKS_)" "$E/13b-verify-all.log" | cut -c1-160
echo "timeouts=$(grep -c 'timeout expired' "$E/13b-verify-all.log")"; pnpm -s foundation:instance status

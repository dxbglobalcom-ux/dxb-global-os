#!/bin/bash
# Part 13e's closing chain, one background command: the one case the lock's clean copy showed wrong is committed
# (tests alone), piece 13's lock made again and committed alone, piece 13 judged alone in a clean copy, and only then
# the bench command's whole — the four port numbers held (timeout-cause/MEASURED.md), the sidecar beside it.
echo 100 > /proc/self/oom_score_adj 2>/dev/null
R="/home/dxb/DxB Global OS"; E="$R/.planning/quick/20261117-temel/stage-0/piece-13/evidence"
cd "$R" || exit 1
export GRAPHIFY_SKIP_HOOK=1
T="Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01B1e4GgN4iDnqDdkudNr9H5"
python3 "$E/timeout-cause/port-keeper.py" $$ & sleep 1
node_modules/.bin/tsc -p foundation/tsconfig.json; code=$?; echo "typecheck exit=$code"; [ "$code" = 0 ] || exit 1
A=foundation/tests/bench-command/a-stopped-proof-on-a-real-instance.test.ts; B=foundation/tests/bench-command/fixtures/a-world-judging-a-throwaway.ts
git add -- "$A" "$B" || exit 1
git commit -q -m "test(temel stage 0, piece 13d): the real cli.ts told SIGHUP judges a throwaway repository — the case held in a copy with no history

The lock's judge runs piece 13's cases in a clean copy without .git; there the command's own world reads no HEAD and
the case's signal raced with BENCH_REFUSED no-repository (the whole run of 2026-12-08 05:34: 880 of 881, lock 13
red). A load hook imported before the real cli.ts now gives its real world a throwaway repository and a temporary
runs; SIGHUP is told once BENCH_RUN is said, which the command says in the same turn in which it starts clean-up's
up — one outcome, written out. Product code untouched.

$T" -- "$A" "$B" > /dev/null 2>&1 || { echo "COMMIT FAILED (tests)"; exit 1; }
echo "tests: $(git log --oneline -1 | cut -c1-80)"
pnpm -s foundation:lock piece-13 > "$E/13e-lock-13-again.log" 2>&1; code=$?
grep -E "^(LOCK_|CASE removed|PROTECTED (added|removed))" "$E/13e-lock-13-again.log" | cut -c1-200; [ "$code" = 0 ] || { echo "LOCK FAILED"; exit 1; }
git add -- foundation/locks/piece-13.json || exit 1
git commit -q -m "test(temel stage 0, piece 13e): piece 13's lock follows the one case corrected

Made again from the index without --anew: the case's name and its file changed, a fixture was added. This commit
holds the lock file and nothing else.

$T" -- foundation/locks/piece-13.json > /dev/null 2>&1 || { echo "COMMIT FAILED (lock)"; exit 1; }
echo "lock: $(git log --oneline -1 | cut -c1-80) $(git show --stat --format= HEAD | tail -1)"
echo "== piece 13 judged alone in a clean copy $(date -Is)"
pnpm -s foundation:verify piece-13 --rev HEAD > "$E/13e-verify-13.out" 2> "$E/13e-verify-13.err"; code=$?
tail -4 "$E/13e-verify-13.out" | cut -c1-220; grep -E "^\s*(Test Files|Tests)\s" "$E/13e-verify-13.err" | tail -2
[ "$code" = 0 ] || { echo "PIECE 13 RED ALONE — the whole is not started"; grep -E "FAIL|timeout expired" "$E/13e-verify-13.err" | head -8 | cut -c1-300; pnpm -s foundation:instance status; exit 1; }
"$E/13e-whole.sh" 4 keeper

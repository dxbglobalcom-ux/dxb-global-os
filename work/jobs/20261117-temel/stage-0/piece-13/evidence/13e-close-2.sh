#!/bin/bash
# Part 13e's closing chain, second pass: two cases that stood exactly on a timer's bound (one struck under lock 1 in
# the whole of 05:50: 599 < 600) are given the few milliseconds a timer may fire early; the two locks they stand
# under are made again; both pieces judged alone in clean copies; then the whole — the four ports held, the sidecar.
echo 100 > /proc/self/oom_score_adj 2>/dev/null
R="/home/dxb/DxB Global OS"; E="$R/.planning/quick/20261117-temel/stage-0/piece-13/evidence"
cd "$R" || exit 1
export GRAPHIFY_SKIP_HOOK=1
T="Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01B1e4GgN4iDnqDdkudNr9H5"
python3 "$E/timeout-cause/port-keeper.py" $$ & sleep 1
node_modules/.bin/tsc -p foundation/tsconfig.json; code=$?; echo "typecheck exit=$code"; [ "$code" = 0 ] || exit 1
A=foundation/tests/bench/where-a-connect-stopped.test.ts; B=foundation/tests/bench-command/the-witness.test.ts
foundation/tests/node_modules/.bin/vitest run --config foundation/tests/vitest.config.ts --allowOnly=false --retry=0 --expect.requireAssertions "$A" "$B" 2>&1 | grep -E "Test Files|Tests " ; [ "${PIPESTATUS[0]}" = 0 ] || { echo "THE TWO FILES RED"; exit 1; }
git add -- "$A" "$B" || exit 1
git commit -q -m "test(temel stage 0, piece 13): two cases stood exactly on a timer's bound — the few milliseconds a timer fires early are allowed

Under lock 1 in the whole run of 2026-12-08 05:50 the tests' own connect helper reported 599 ms waited at a 600 ms
bound, and its case asked for at least 600. The same reading stands in the witness's case (first= at a 300 ms bound).
Both now allow 5 ms, said in the case's name where the name said the bound. Product code untouched.

$T" -- "$A" "$B" > /dev/null 2>&1 || { echo "COMMIT FAILED (tests)"; exit 1; }
echo "tests: $(git log --oneline -1 | cut -c1-80)"
: > "$E/13e-lock-again-2.log"
for n in 1 13; do pnpm -s foundation:lock "piece-$n" >> "$E/13e-lock-again-2.log" 2>&1 || { echo "LOCK FAILED piece-$n"; tail -5 "$E/13e-lock-again-2.log"; exit 1; }; done
grep -E "^(LOCK_|CASE (removed|added))" "$E/13e-lock-again-2.log" | cut -c1-160
git add -- foundation/locks/piece-1.json foundation/locks/piece-13.json || exit 1
git commit -q -m "test(temel stage 0, piece 13e): locks 1 and 13 follow the two cases corrected

Made again from the index without --anew. This commit holds the two lock files and nothing else.

$T" -- foundation/locks/piece-1.json foundation/locks/piece-13.json > /dev/null 2>&1 || { echo "COMMIT FAILED (locks)"; exit 1; }
echo "locks: $(git log --oneline -1 | cut -c1-80) $(git show --stat --format= HEAD | tail -1)"
for n in 1 13; do
  pnpm -s foundation:verify "piece-$n" --rev HEAD > "$E/13e-verify-$n.out" 2> "$E/13e-verify-$n.err"; code=$?
  tail -1 "$E/13e-verify-$n.out" | cut -c1-200
  [ "$code" = 0 ] || { echo "PIECE $n RED ALONE — the whole is not started"; grep -E "FAIL|timeout expired|AssertionError" "$E/13e-verify-$n.err" | head -8 | cut -c1-300; pnpm -s foundation:instance status; exit 1; }
done
"$E/13e-whole.sh" 5 keeper

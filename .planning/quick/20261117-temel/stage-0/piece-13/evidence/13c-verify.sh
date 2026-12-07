#!/bin/bash
# Part 13c, after the code is committed: the typecheck, the auditor's two test files and the reader of unchecked
# removals with the port's witness beside them, then every lock at HEAD. One background command.
echo 100 > /proc/self/oom_score_adj 2>/dev/null
R="/home/dxb/DxB Global OS"; E="$R/.planning/quick/20261117-temel/stage-0/piece-13/evidence"
cd "$R" || exit 1
echo "== HEAD $(git rev-parse HEAD) $(date -Is)"
node "$E/13b-timeout/probe.mjs" > "$E/13c-probe.log" 2>&1 & PROBE=$!
trap 'kill $PROBE 2>/dev/null' EXIT
pnpm -s foundation:typecheck; echo "typecheck exit=$?"
: > "$E/13c-green-with-the-code.log"
for f in auditor/without-the-bench auditor/on-a-fresh-instance bench/no-unchecked-removal; do
  pnpm exec vitest run --config foundation/tests/vitest.config.ts "foundation/tests/$f.test.ts" >> "$E/13c-green-with-the-code.log" 2>&1; echo "$f exit=$?"
done
grep -E "^\s*(Test Files|Tests)\s" "$E/13c-green-with-the-code.log"
pnpm -s foundation:verify --all --rev HEAD > "$E/13c-verify-all.log" 2>&1; echo "verify --all exit=$?"
grep -E "^(OFFENCE|LOCK_GREEN|LOCK_RED|LOCKS_)" "$E/13c-verify-all.log" | cut -c1-60
echo "timeouts=$(cat "$E/13c-verify-all.log" "$E/13c-green-with-the-code.log" | grep -c 'timeout expired')"
kill $PROBE 2>/dev/null
echo "witness: $(grep -c ANSWERED "$E/13c-probe.log") answered, slowest $(grep ANSWERED "$E/13c-probe.log" | sed 's/.*first=\([0-9]*\).*/\1/' | sort -n | tail -1) ms, timeouts $(grep -c TIMEOUT "$E/13c-probe.log")"
pnpm -s foundation:instance status; ls "$HOME/.local/state/dxb/foundation-bench/"

#!/bin/bash
# Part 13a: the new tests at the tests' commit, before the code — red for the right reason.
R="/home/dxb/DxB Global OS"; E="$R/.planning/quick/20261117-temel/stage-0/piece-13/evidence"
cd "$R" || exit 1
echo "== HEAD $(git rev-parse HEAD)" > "$E/13a-red-at-the-tests-commit.log"
T=foundation/tests/lock
pnpm exec vitest run --config foundation/tests/vitest.config.ts $T/pure-texts.test.ts $T/lock-anew.test.ts $T/lock-anew-refusals.test.ts $T/verify-anew.test.ts $T/verify-anew-reading.test.ts >> "$E/13a-red-at-the-tests-commit.log" 2>&1
echo "exit=$?"; grep -E "^\s*(Test Files|Tests)\s" "$E/13a-red-at-the-tests-commit.log"; grep -c "anew is not known" "$E/13a-red-at-the-tests-commit.log"

#!/bin/bash
# Piece 20, the fixture's rename judged alone: waits until the bench is free, reserves it, then runs every test
# file the rename reaches (Test Hand A's import closure: six that need no instance, fourteen that make one),
# one file at a time, the real chain untouched. One wake for the lead; its last line is the verdict.
set -u
echo 100 > /proc/self/oom_score_adj 2>/dev/null
R="/home/dxb/DxB Global OS"; E="$R/work/jobs/20261117-temel/stage-1/piece-20/evidence"; C="$R/tools/scripts/ops/dxb_continuity.py"
say() { echo "$(date +%H:%M:%S) $*" | tee -a "$E/rename-run.log"; }
: > "$E/rename-run.log"
n=0
until ! python3 "$C" status | grep -q '"@bench"' && [ "$(pnpm -s --dir "$R" foundation:instance status | tail -1)" = "INSTANCE_ABSENT" ]; do
  n=$((n+1)); [ $n -gt 240 ] && { say "RENAME_NOT_RUN the bench was not free after four hours"; exit 2; }; sleep 60
done
python3 "$C" note temel-p20 --path work/jobs/20261117-temel --path foundation/tests --path foundation/locks --path @bench --next "piece 20: the fixture rename's test files run on the bench (about 20 minutes)" > /dev/null 2>&1
say "bench reserved"
[ -z "$(git -C "$R" status --porcelain -- db)" ] || { say "RENAME_NOT_RUN db/ differs"; exit 2; }
red=0
for f in snapshot/without-the-bench.test.ts upgrade/without-the-bench.test.ts outside/without-the-bench.test.ts \
  separation/without-the-bench.test.ts workers/without-the-bench.test.ts workers/the-rows-that-stand-without-the-bench.test.ts \
  auditor/on-a-fresh-instance.test.ts liveness/on-a-fresh-instance.test.ts outside/on-a-fresh-instance.test.ts \
  outside/the-third-file-on-a-fresh-instance.test.ts separation/the-attempts-on-a-fresh-instance.test.ts \
  separation/the-text-on-a-fresh-instance.test.ts separation/the-third-file-on-a-fresh-instance.test.ts \
  snapshot/a-file-left-out.test.ts snapshot/on-a-fresh-instance.test.ts upgrade/clean.test.ts upgrade/upgraded.test.ts \
  workers/a-check-that-judges-no-standing-row-on-a-fresh-instance.test.ts \
  workers/a-rule-a-standing-row-breaks-on-a-fresh-instance.test.ts \
  workers/the-change-over-rows-that-stand-on-a-fresh-instance.test.ts; do
  o="$E/rename/$(echo "$f" | tr '/' '_').out"
  pnpm -s -C "$R" exec vitest run --config foundation/tests/vitest.config.ts "$f" > "$o" 2>&1; x=$?
  [ $x -eq 0 ] || red=$((red+1))
  say "exit=$x $f — $(grep -E '^\s+Tests ' "$o" | tail -1 | sed 's/^ *//' | cut -c1-80)"
done
say "instance: $(pnpm -s --dir "$R" foundation:instance status | tail -1)"
[ $red -eq 0 ] && say "RENAME_GREEN files=20" || say "RENAME_RED files_red=$red"

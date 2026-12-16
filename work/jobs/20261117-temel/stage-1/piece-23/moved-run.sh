#!/usr/bin/env bash
# Piece 23, contract §5 M: every test file the moved texts reach, one at a time on the bench. Names given as
# arguments run those alone. One wake for the lead; its last line is the verdict.
R="/home/dxb/DxB Global OS"; E="$R/work/jobs/20261117-temel/stage-1/piece-23/evidence"; mkdir -p "$E/moved"
echo 100 > /proc/self/oom_score_adj 2>/dev/null
[ "$(pnpm -s --dir "$R" foundation:instance status | tail -1)" = "INSTANCE_ABSENT" ] || { echo "MOVED_NOT_RUN the bench is taken"; exit 2; }
files=("$@")
[ ${#files[@]} -gt 0 ] || files=(
  tells/the-memory-over-file-eighteen-on-a-fresh-instance tells/the-desk-over-file-seventeen-on-a-fresh-instance
  identity/the-way-in-on-a-fresh-instance identity/without-the-bench desk/on-a-fresh-instance runs/on-a-fresh-instance
  snapshot/without-the-bench upgrade/without-the-bench outside/without-the-bench separation/without-the-bench
  snapshot/on-a-fresh-instance tells/the-claim-over-file-sixteen-on-a-fresh-instance tells/what-is-kept-on-a-fresh-instance tells/the-log-over-file-fifteen-on-a-fresh-instance
  auditor/on-a-fresh-instance tells/what-the-system-tells-on-a-fresh-instance outside/the-third-file-on-a-fresh-instance
  outside/on-a-fresh-instance snapshot/a-file-left-out upgrade/clean upgrade/upgraded liveness/on-a-fresh-instance
  separation/the-text-on-a-fresh-instance workers/the-change-over-rows-that-stand-on-a-fresh-instance
  workers/a-rule-a-standing-row-breaks-on-a-fresh-instance workers/a-check-that-judges-no-standing-row-on-a-fresh-instance
  principals/upgraded shape/the-owner-alone-and-the-vocabularies-on-a-fresh-instance principals/on-a-fresh-instance
  workers/the-owner-alone-and-what-stays-open-on-a-fresh-instance identity/the-ninth-file-on-a-fresh-instance
  bench/the-ceo-step-proves-what-it-binds clock/on-a-platform-closed-to-public
  separation/the-attempts-on-a-fresh-instance separation/the-third-file-on-a-fresh-instance
  workers/the-agents-principal-on-a-fresh-instance law/on-a-fresh-instance law/without-the-bench tells/without-the-bench
  workers/the-rows-that-stand-without-the-bench auditor/without-the-bench)
red=0
for f in "${files[@]}"; do
  o="$E/moved/${f//\//_}.out"
  [ -f "$R/foundation/tests/$f.test.ts" ] || { echo "MISSING $f"; red=$((red+1)); continue; }
  NO_COLOR=1 pnpm -s --dir "$R" exec vitest run --config foundation/tests/vitest.config.ts "$f.test.ts" > "$o" 2>&1; x=$?
  [ $x -eq 0 ] || red=$((red+1))
  echo "$(date +%H:%M:%S) exit=$x $f — $(grep -E '^ +Tests ' "$o" | tail -1 | xargs)"
done
echo "instance: $(pnpm -s --dir "$R" foundation:instance status | tail -1)"
[ $red -eq 0 ] && echo "MOVED_GREEN files=${#files[@]}" || { echo "MOVED_RED files_red=$red of ${#files[@]}"; exit 1; }

#!/usr/bin/env bash
# Piece 26, contract §5 M: every test file the moved texts reach, one at a time on the bench. Names given as
# arguments run those alone. One wake for the lead; its last line is the verdict.
R="${ROOT:-/home/dxb/DxB Global OS}"; E="/home/dxb/DxB Global OS/work/jobs/20261117-temel/stage-1/piece-26/evidence"; M="${OUT:-moved}"; mkdir -p "$E/$M"
echo 100 > /proc/self/oom_score_adj 2>/dev/null
[ "$(pnpm -s --dir "$R" foundation:instance status | tail -1)" = "INSTANCE_ABSENT" ] || { echo "MOVED_NOT_RUN the bench is taken"; exit 2; }
files=("$@")
[ ${#files[@]} -gt 0 ] || files=(
  snapshot/on-a-fresh-instance tells/the-versions-over-file-twenty-one-on-a-fresh-instance auditor/on-a-fresh-instance
  law/on-a-fresh-instance halal/worker-on-a-fresh-instance runs/on-a-fresh-instance
  birth/needs-on-a-fresh-instance desk/on-a-fresh-instance birth/desk-on-a-fresh-instance
  birth/tables-on-a-fresh-instance birth/on-a-fresh-instance liveness/on-a-fresh-instance
  identity/the-way-in-on-a-fresh-instance separation/the-attempts-on-a-fresh-instance separation/the-text-on-a-fresh-instance
  outside/the-third-file-on-a-fresh-instance tells/what-is-kept-on-a-fresh-instance tells/what-the-system-tells-on-a-fresh-instance
  tells/the-screen-over-file-twenty-on-a-fresh-instance principals/upgraded upgrade/upgraded
  bench/the-ceo-step-proves-what-it-binds birth/the-change-over-rows-that-stand-on-a-fresh-instance clock/on-a-platform-closed-to-public
  desk/very-large-desk halal/birth-on-a-fresh-instance halal/migration-on-a-fresh-instance
  halal/rulings-on-a-fresh-instance halal/sign-in-on-a-fresh-instance halal/tables-on-a-fresh-instance
  identity/the-ninth-file-on-a-fresh-instance memory/on-a-fresh-instance outside/on-a-fresh-instance
  principals/on-a-fresh-instance runs/five-workers separation/the-third-file-on-a-fresh-instance
  shape/the-owner-alone-and-the-vocabularies-on-a-fresh-instance snapshot/a-file-left-out tells/the-birth-over-file-nineteen-on-a-fresh-instance
  tells/the-claim-over-file-sixteen-on-a-fresh-instance tells/the-desk-over-file-seventeen-on-a-fresh-instance tells/the-log-over-file-fifteen-on-a-fresh-instance
  tells/the-memory-over-file-eighteen-on-a-fresh-instance upgrade/clean workers/a-check-that-judges-no-standing-row-on-a-fresh-instance
  workers/a-rule-a-standing-row-breaks-on-a-fresh-instance workers/the-agents-principal-on-a-fresh-instance workers/the-change-over-rows-that-stand-on-a-fresh-instance
  workers/the-owner-alone-and-what-stays-open-on-a-fresh-instance bench-command/a-failed-proof-on-a-real-instance bench-command/the-guard-on-a-real-instance
  bench-command/the-proof-on-a-real-instance birth/without-the-bench law/without-the-bench
  tells/without-the-bench snapshot/without-the-bench upgrade/without-the-bench
  outside/without-the-bench separation/without-the-bench auditor/without-the-bench
  identity/without-the-bench desk/without-the-bench fixed/without-the-bench
  memory/without-the-bench runs/without-the-bench workers/without-the-bench
  workers/the-rows-that-stand-without-the-bench shape/without-the-bench passes/function-files-hold-their-function)
red=0
for f in "${files[@]}"; do
  o="$E/$M/${f//\//_}.out"
  [ -f "$R/foundation/tests/$f.test.ts" ] || { echo "MISSING $f"; red=$((red+1)); continue; }
  NO_COLOR=1 pnpm -s --dir "$R" exec vitest run --config foundation/tests/vitest.config.ts "$f.test.ts" > "$o" 2>&1; x=$?
  [ $x -eq 0 ] || red=$((red+1))
  echo "$(date +%H:%M:%S) exit=$x $f — $(grep -E '^ +Tests ' "$o" | tail -1 | xargs)"
done
echo "instance: $(pnpm -s --dir "$R" foundation:instance status | tail -1)"
[ $red -eq 0 ] && echo "MOVED_GREEN files=${#files[@]}" || { echo "MOVED_RED files_red=$red of ${#files[@]}"; exit 1; }

#!/usr/bin/env bash
# The day's one run over every lock, at one revision: night.sh <revision>. One wake for the lead.
R="/home/dxb/DxB Global OS"; O="$R/work/jobs/20261117-temel/stage-1/piece-26/evidence/verdict"; C="${1:?revision}"
echo 100 > /proc/self/oom_score_adj 2>/dev/null; mkdir -p "$O"; export NO_COLOR=1
[ "$(pnpm -s --dir "$R" foundation:instance status | tail -1)" = "INSTANCE_ABSENT" ] || { echo "NOT_RUN the bench is taken"; exit 2; }
pnpm -s --dir "$R" foundation:typecheck > "$O/typecheck.out" 2>&1; a=$?
pnpm -s --dir "$R" tools:test > "$O/tools.out" 2>&1; c=$?
pnpm -s --dir "$R" foundation:verify --all --rev "$C" > "$O/verify-all.out" 2>&1; b=$?
echo "rev=$C typecheck=$a tools=$c ($(grep -E '^ +Tests ' "$O/tools.out" | tail -1 | xargs)) verify=$b ($(tail -1 "$O/verify-all.out"))" | tee "$O/VERDICT.txt"; exit $b

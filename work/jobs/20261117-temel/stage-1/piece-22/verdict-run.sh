#!/usr/bin/env bash
# Piece 22's last verdict, at one revision. One wake for the lead.
R="/home/dxb/DxB Global OS"; O="$R/work/jobs/20261117-temel/stage-1/piece-22/evidence/verdict"; C="${1:?revision}"
cd "$R" || exit 1; echo 100 > /proc/self/oom_score_adj 2>/dev/null; mkdir -p "$O"; export NO_COLOR=1
pnpm -s foundation:typecheck > "$O/typecheck.out" 2>&1; a=$?
pnpm -s tools:test > "$O/tools.out" 2>&1; c=$?
pnpm -s foundation:verify --all --rev "$C" > "$O/verify-all.out" 2>&1; b=$?
echo "rev=$C typecheck=$a tools=$c ($(grep -E '^ +Tests ' "$O/tools.out" | tail -1 | xargs)) verify=$b ($(tail -1 "$O/verify-all.out"))" | tee "$O/VERDICT.txt"

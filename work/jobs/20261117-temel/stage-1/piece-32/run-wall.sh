#!/usr/bin/env bash
# The wall's suites on this machine, exactly as the tree stands: run-wall.sh <name of the output> [<paths under foundation/tests>]. One wake for the lead.
R="/home/dxb/DxB Global OS"; O="$R/work/jobs/20261117-temel/stage-1/piece-32/evidence/${1:?name}.out"; shift
[ $# -gt 0 ] || set -- wall/
echo 100 > /proc/self/oom_score_adj 2>/dev/null
{ git -C "$R" rev-parse HEAD; git -C "$R" status --short -- foundation/wall foundation/tests/wall; } > "$O"
s=$(date +%s); NO_COLOR=1 pnpm -s --dir "$R" exec vitest run --config foundation/tests/vitest.config.ts "$@" >> "$O" 2>&1; code=$?
grep -E '^ *(Tests|Test Files) ' "$O"; echo "seconds=$(( $(date +%s) - s )) exit=$code"
grep -E '^ FAIL |^ *(×|✗)' "$O" | sort -u | cut -c1-160 | head -60
echo "left: $(systemctl --user list-units --all 'dxb-seat-*' --no-legend | wc -l) scopes, $(ls -d /var/tmp/seat32-* 2>/dev/null | wc -l) folders"; exit $code

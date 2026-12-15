#!/usr/bin/env bash
# A copy's code on the bench, exactly as it stands: run-copy.sh <copy's directory> <name of the output>. One wake for the lead.
J="/home/dxb/DxB Global OS/work/jobs/20261117-temel/stage-1/piece-21"; W="${1:?directory}"; O="$J/evidence/${2:?name}.out"
echo 100 > /proc/self/oom_score_adj 2>/dev/null
[ "$(pnpm -s --dir "$W" foundation:instance status | tail -1)" = "INSTANCE_ABSENT" ] || { echo "NOT_RUN the bench is taken"; exit 2; }
git -C "$W" status --short -- db foundation > "$O"; (cd "$W" && find db -type f | sort | xargs sha256sum | sha256sum) >> "$O"
NO_COLOR=1 pnpm -s --dir "$W" exec vitest run --config foundation/tests/vitest.config.ts law/ runs/ >> "$O" 2>&1; code=$?
grep -E '^ *(Tests|Test Files) ' "$O"; grep -E 'RUNS_|DXB_RUNS_SEED' "$O"
echo "instance: $(pnpm -s --dir "$W" foundation:instance status | tail -1)"; echo "COPY $2 exit=$code"; exit $code

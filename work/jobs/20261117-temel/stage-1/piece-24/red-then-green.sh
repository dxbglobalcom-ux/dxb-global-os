#!/usr/bin/env bash
# The audit's cases over the corrected code, then over the code as it was audited, both in a copy apart holding the tests as they stand now. One wake for the lead.
R="/home/dxb/DxB Global OS"; P="$R/work/jobs/20261117-temel/stage-1/piece-24"; W=/home/dxb/dxb-p24-red
echo 100 > /proc/self/oom_score_adj 2>/dev/null
rm -rf /tmp/p24-tests && rsync -a --exclude node_modules "$R/foundation/tests/" /tmp/p24-tests/
for p in $(pgrep -f 'dxb-p24-red exec vitest'); do tail --pid="$p" -f /dev/null; done
git -C "$W" checkout -qf --detach "${1:?the corrected code}" || exit 1
rsync -a --delete --exclude node_modules /tmp/p24-tests/ "$W/foundation/tests/"
[ "$(pnpm -s --dir "$R" foundation:instance status | tail -1)" = "INSTANCE_ABSENT" ] || { echo "NOT_RUN the bench is taken"; exit 2; }
run() { NO_COLOR=1 pnpm -s --dir "$W" exec vitest run --config foundation/tests/vitest.config.ts birth/ > "$P/evidence/$1.out" 2>&1; echo "$1: $(grep -E '^ *Tests ' "$P/evidence/$1.out" | xargs)"; grep -E '^ FAIL ' "$P/evidence/$1.out" | sort -u | cut -c1-190 | head -${2}; }
run audit-green 60
git -C "$W" checkout -q e7dd70e6 -- db; run audit-red 90

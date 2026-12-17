#!/usr/bin/env bash
# The audit's cases over the code as it was audited (75d06971), in the copy apart. One wake for the lead.
R="/home/dxb/DxB Global OS"; W=/home/dxb/dxb-p25-red; O="$(dirname "$(readlink -f "$0")")/evidence/audit-red.out"
echo 100 > /proc/self/oom_score_adj 2>/dev/null
[ "$(pnpm -s --dir "$R" foundation:instance status | tail -1)" = "INSTANCE_ABSENT" ] || { echo "NOT_RUN the bench is taken"; exit 2; }
git -C "$W" checkout -qf --detach 75d06971 || exit 1
rsync -a --delete --exclude node_modules "$R/foundation/tests/" "$W/foundation/tests/"
NO_COLOR=1 pnpm -s --dir "$W" exec vitest run --config foundation/tests/vitest.config.ts halal/ > "$O" 2>&1
grep -E '^ *Tests ' "$O"; grep -E '^ FAIL ' "$O" | sort -u | cut -c1-200

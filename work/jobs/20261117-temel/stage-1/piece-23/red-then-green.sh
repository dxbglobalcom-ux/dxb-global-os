#!/usr/bin/env bash
# The audit's cases over the code as it was audited (a copy at e2760e61 with the tree's tests), then over the tree's. One wake for the lead.
R="/home/dxb/DxB Global OS"; P="$R/work/jobs/20261117-temel/stage-1/piece-23"; W=/home/dxb/dxb-p23-red
echo 100 > /proc/self/oom_score_adj 2>/dev/null
[ -d "$W" ] || git -C "$R" worktree add --detach "$W" HEAD >/dev/null || exit 1
git -C "$W" checkout -q --detach HEAD && rsync -a --delete "$R/foundation/tests/" "$W/foundation/tests/"
git -C "$W" checkout -q e2760e61 -- db
[ -e "$W/node_modules" ] || pnpm -s --dir "$W" install --offline --frozen-lockfile > /tmp/p23-install.out 2>&1
[ "$(pnpm -s --dir "$R" foundation:instance status | tail -1)" = "INSTANCE_ABSENT" ] || { echo "NOT_RUN the bench is taken"; exit 2; }
NO_COLOR=1 pnpm -s --dir "$W" exec vitest run --config foundation/tests/vitest.config.ts memory/ > "$P/evidence/audit-red.out" 2>&1
echo "OLD CODE: $(grep -E '^ *Tests ' "$P/evidence/audit-red.out" | xargs)"
"$P/run-memory.sh" audit-green | sed 's/^/NEW CODE: /'

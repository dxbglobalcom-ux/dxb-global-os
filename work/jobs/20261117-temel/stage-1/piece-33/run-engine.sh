#!/usr/bin/env bash
# The engine's cases on the bench, from a copy: HEAD, and over it this piece's files as the tree has them.
# run-engine.sh <name of the output> [<paths under foundation/tests>]. One wake for the lead.
set -u
R="/home/dxb/DxB Global OS"; O="$R/work/jobs/20261117-temel/stage-1/piece-33/evidence/${1:?name}.out"; shift
[ $# -gt 0 ] || set -- engine/
echo 100 > /proc/self/oom_score_adj 2>/dev/null
mkdir -p "$(dirname "$O")"; C=$(mktemp -d /var/tmp/p33-copy-XXXXXX)
git -C "$R" archive HEAD foundation db package.json pnpm-lock.yaml pnpm-workspace.yaml $(git -C "$R" ls-tree -r HEAD --name-only | grep -E "^[^ ]*package\.json$" | grep -v ^foundation) | tar -x -C "$C" || exit 98
for p in foundation/engine foundation/store foundation/tests/engine foundation/chain/src/types.ts foundation/chain/src/doors.ts \
  foundation/chain/package.json foundation/tests/package.json foundation/tsconfig.json pnpm-lock.yaml; do
  [ -e "$R/$p" ] && mkdir -p "$C/$(dirname "$p")" && rsync -a --exclude node_modules "$R/$p" "$C/$(dirname "$p")/"
done
{ echo "HEAD $(git -C "$R" rev-parse HEAD)"; pnpm --dir "$C" install --offline --frozen-lockfile; } > "$O" 2>&1 || { tail -20 "$O"; echo "copy kept: $C"; exit 97; }
s=$(date +%s); NO_COLOR=1 pnpm -s --dir "$C" exec vitest run --config foundation/tests/vitest.config.ts "$@" >> "$O" 2>&1; code=$?
grep -E '^ *(Tests|Test Files) ' "$O"; echo "seconds=$(( $(date +%s) - s )) exit=$code"
grep -E '^ FAIL |^ *(×|✗)' "$O" | sort -u | cut -c1-170 | head -80
echo "left: $(systemctl --user list-units --all 'dxb-seat-*' --no-legend | wc -l) scopes"; echo "copy: $C"; exit $code

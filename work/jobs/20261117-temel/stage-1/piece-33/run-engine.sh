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
# DOORS=1: the doors' types alone, written from this copy's chain on a fresh instance into the tree; no case runs, for a run that judges makes nothing.
if [ "${DOORS:-}" = 1 ]; then
  T=$(mktemp -d /var/tmp/p33-types-XXXXXX)
  ( cd "$C" && node foundation/bench/src/cli.ts fresh && node foundation/chain/src/cli.ts up && node foundation/bench/src/cli.ts logins &&
    printf '%s\n' 'import { writeFileSync } from "node:fs";' 'import { loginConnectionString } from "@dxb-foundation/bench";' \
      'writeFileSync(process.argv[2], loginConnectionString("os_engine"), { mode: 0o600 });' > foundation/tests/p33-address.ts &&
    node foundation/tests/p33-address.ts "$T/a" && node foundation/chain/src/types.ts --address "$T/a" &&
    cp foundation/chain/src/doors.ts "$R/foundation/chain/src/doors.ts" ) >> "$O" 2>&1; made=$?
  rm -f "$T/a" "$C/foundation/tests/p33-address.ts"; rmdir "$T"
  ( cd "$C" && node foundation/bench/src/cli.ts down ) >> "$O" 2>&1
  echo "types exit=$made, $(wc -l < "$R/foundation/chain/src/doors.ts") lines"; [ "$made" = 0 ] || { tail -15 "$O"; exit 96; }
  pnpm -s --dir "$C" foundation:typecheck >> "$O" 2>&1 || { echo "typecheck red over the new types"; tail -15 "$O"; exit 95; }
  echo "doors: $(grep -c returns "$R/foundation/chain/src/doors.ts") copy: $C"; exit 0
fi
s=$(date +%s); NO_COLOR=1 pnpm -s --dir "$C" exec vitest run --config foundation/tests/vitest.config.ts "$@" >> "$O" 2>&1; code=$?
grep -E '^ *(Tests|Test Files) ' "$O"; echo "seconds=$(( $(date +%s) - s )) exit=$code"
grep -E '^ FAIL |^ *(×|✗)' "$O" | sort -u | cut -c1-170 | head -80
echo "left: $(systemctl --user list-units --all 'dxb-seat-*' --no-legend | wc -l) scopes"; echo "copy: $C"; exit $code

#!/bin/bash
# Piece 9b, the lead's measurement before the contract: on a fresh instance with the real chain applied, which
# relations outside os a chain role is tied to, and every policy those relations hold. Read-only after `chain up`.
set -u
R="/home/dxb/DxB Global OS"; M="$R/.planning/quick/20261117-temel/stage-0/piece-9b/evidence/measure-1"
chain() { node "$R/foundation/chain/src/cli.ts" "$@"; }
bench() { node "$R/foundation/bench/src/cli.ts" "$@" 2>/dev/null | tail -1 | sed 's/sysid=[0-9]*/sysid=<n>/'; }
back() { echo "== down: $(bench down)"; echo "== $(bench status)"; }
trap back EXIT
cd "$R" || exit 1
echo "== fresh: $(bench fresh)"
echo "== chain up: $(chain up 2>&1 | tail -1)"
chain snapshot > "$M/real.snapshot.txt" 2>"$M/snapshot.err"; echo "snapshot lines=$(wc -l < "$M/real.snapshot.txt")"
diff -q "$M/real.snapshot.txt" "$R/foundation/tests/snapshot/expected/real.snapshot.txt" && echo "EQUAL to the expected real text"
export PGPASSWORD=postgres PGHOST=127.0.0.1 PGPORT=54522 PGUSER=postgres PGDATABASE=postgres PGCONNECT_TIMEOUT=10
psql -X -v ON_ERROR_STOP=0 -P pager=off -x -f "$M/tied.sql" 2>&1

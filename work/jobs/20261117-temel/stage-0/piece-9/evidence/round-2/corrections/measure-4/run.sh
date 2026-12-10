#!/bin/bash
# The lead's measurement of the corrected fifth file (piece 9, round 2, after the second audit): the chain applied to a
# fresh instance with the corrected bytes, the three real texts printed, the corrected policies tried as os_owner, and
# what the view's dependency refuses the platform (Fable's B4). The tree's file is put back on every path.
set -u
R="/home/dxb/DxB Global OS"; H="$R/.planning/quick/20261117-temel/stage-0/piece-9/evidence/round-2/corrections"; M="$H/measure-4"
chain() { node "$R/foundation/chain/src/cli.ts" "$@"; }
bench() { node "$R/foundation/bench/src/cli.ts" "$@" 2>/dev/null | tail -1 | sed 's/sysid=[0-9]*/sysid=<n>/'; }
back() { cp "$H/old/0005-broadcast.sql" "$R/db/schema/0005-broadcast.sql"; echo "== down: $(bench down)"; echo "== $(bench status)"; }
trap back EXIT
cd "$R" || exit 1
cp "$H/0005-broadcast.sql" "$R/db/schema/0005-broadcast.sql"
echo "== fresh: $(bench fresh)"
chain inventory > "$M/fresh.inventory.txt" 2>/dev/null
echo "== chain up: $(chain up 2>&1 | tail -1)"
chain snapshot > "$M/real.snapshot.txt" 2>"$M/snapshot.err"; echo "snapshot lines=$(wc -l < "$M/real.snapshot.txt")"
chain outside --before "$M/fresh.inventory.txt" > "$M/real.outside.txt" 2>"$M/outside.err"; echo "outside lines=$(wc -l < "$M/real.outside.txt")"
chain separation > "$M/real.separation.txt" 2>"$M/separation.err"; echo "separation lines=$(wc -l < "$M/real.separation.txt")"
export PGPASSWORD=postgres PGHOST=127.0.0.1 PGPORT=54522 PGUSER=postgres PGDATABASE=postgres PGCONNECT_TIMEOUT=10
echo "== the policies tried as os_owner"
psql -X -v ON_ERROR_STOP=0 -P pager=off -f "$M/policies.sql" 2>&1
echo "== what the view's dependency refuses the platform (as supabase_admin, each rolled back)"
docker exec -i supabase_db_DxB_Foundation psql -U supabase_admin -d postgres -X -v ON_ERROR_STOP=0 -P pager=off -f - < "$M/dependency.sql" 2>&1

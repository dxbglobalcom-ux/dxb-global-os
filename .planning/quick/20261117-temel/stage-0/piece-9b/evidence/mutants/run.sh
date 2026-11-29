#!/bin/bash
# Piece 9b after the audit (A2): each of the three wrong implementations Sol wrote is put in place of the code, the
# snapshot's bench file is run, and the first case that goes red is printed; the code is put back from HEAD on
# every path. Then the right code once more, and the measurement of the tied relations on the real chain.
set -u
R="/home/dxb/DxB Global OS"; E="$R/.planning/quick/20261117-temel/stage-0/piece-9b/evidence"; S="$R/foundation/chain/src/snapshot"
cd "$R" || exit 1
back() { git -C "$R" checkout -q HEAD -- foundation/chain/src/snapshot/sql.ts foundation/chain/src/snapshot/outside.ts; }
trap back EXIT
run() { pnpm -s foundation:test foundation/tests/snapshot/on-a-fresh-instance.test.ts > "$E/mutants/$1.out" 2>&1
        echo "== $1 exit=$? $(grep -E '^ *Tests ' "$E/mutants/$1.out" | tr -s ' ')"; grep -E "^ *(×|✗|FAIL) " "$E/mutants/$1.out" | head -3 | cut -c1-260; }
back
python3 - "$S/sql.ts" <<'PY'
import sys; p=sys.argv[1]; s=open(p).read(); a="and tied_s.objid = ${relation}"
assert s.count(a)==1; open(p,"w").write(s.replace(a,a+" and (tied_s.deptype <> 'a' or tied_s.objsubid <> 0)"))
PY
run m1-table-grant-ignored; back
python3 - "$S/sql.ts" <<'PY'
import sys; p=sys.argv[1]; s=open(p).read(); a="or exists (select 1 from pg_catalog.pg_policy tied_y"
assert s.count(a)==1; open(p,"w").write(s.replace(a,"or false and exists (select 1 from pg_catalog.pg_policy tied_y"))
PY
run m2-policy-tie-ignored; back
python3 - "$S/outside.ts" <<'PY'
import sys; p=sys.argv[1]; s=open(p).read(); a='${flag("c.relforcerowsecurity")}'
assert s.count(a)==1; open(p,"w").write(s.replace(a,'${flag("c.relrowsecurity and c.relforcerowsecurity")}'))
PY
run m3-force-only-while-on; back
git -C "$R" diff --quiet HEAD -- foundation/chain && echo "== the code is HEAD's again"
run right-code
M="$E/measure-2"
bench() { node "$R/foundation/bench/src/cli.ts" "$@" 2>/dev/null | tail -1 | sed 's/sysid=[0-9]*/sysid=<n>/'; }
echo "== fresh: $(bench fresh)"; echo "== chain up: $(node "$R/foundation/chain/src/cli.ts" up 2>&1 | tail -1)"
PGPASSWORD=postgres PGHOST=127.0.0.1 PGPORT=54522 PGUSER=postgres PGDATABASE=postgres PGCONNECT_TIMEOUT=10 psql -X -v ON_ERROR_STOP=0 -P pager=off -f "$M/tied.sql" > "$M/run.out" 2>&1
echo "== down: $(bench down)"; echo "== $(bench status)"; head -12 "$M/run.out"

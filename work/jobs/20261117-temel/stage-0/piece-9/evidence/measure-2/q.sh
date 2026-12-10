#!/bin/bash
# usage: q.sh <sqlfile> — runs as postgres on the FOUNDATION bench only (127.0.0.1:54522); refuses a cluster whose sysid is not the bench's own record
set -u
want=$(node "/home/dxb/DxB Global OS/foundation/bench/src/cli.ts" status 2>/dev/null | sed -n 's/^INSTANCE_STANDING sysid=\([0-9]*\)$/\1/p')
export PGPASSWORD=postgres PGHOST=127.0.0.1 PGPORT=54522 PGUSER=postgres PGDATABASE=postgres PGCONNECT_TIMEOUT=10
sys=$(psql -X -At -c "select system_identifier from pg_control_system()")
if [ -z "$want" ] || [ "$sys" != "$want" ]; then echo "REFUSED: cluster $sys is not the foundation bench ($want)"; exit 9; fi
psql -X -v ON_ERROR_STOP=0 -P pager=off -f "$1" 2>&1

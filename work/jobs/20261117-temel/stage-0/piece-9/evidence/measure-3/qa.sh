#!/bin/bash
# usage: qa.sh <sqlfile> — runs as supabase_admin inside the FOUNDATION db container only; refuses another cluster
set -u
want=$(node "/home/dxb/DxB Global OS/foundation/bench/src/cli.ts" status 2>/dev/null | sed -n 's/^INSTANCE_STANDING sysid=\([0-9]*\)$/\1/p')
C=supabase_db_DxB_Foundation
sys=$(docker exec -i $C psql -U supabase_admin -d postgres -X -At -c "select system_identifier from pg_control_system()")
if [ -z "$want" ] || [ "$sys" != "$want" ]; then echo "REFUSED: cluster $sys is not the foundation bench ($want)"; exit 9; fi
docker exec -i $C psql -U supabase_admin -d postgres -X -P pager=off < "$1" 2>&1

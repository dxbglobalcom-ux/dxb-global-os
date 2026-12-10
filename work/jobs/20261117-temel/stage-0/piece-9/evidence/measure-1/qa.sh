#!/bin/bash
# usage: qa.sh <sqlfile> — runs as supabase_admin inside the FOUNDATION db container only; refuses another cluster
set -u
C=supabase_db_DxB_Foundation
sys=$(docker exec -i $C psql -U supabase_admin -d postgres -X -At -c "select system_identifier from pg_control_system()")
if [ "$sys" != "7713388014380769319" ]; then echo "REFUSED: cluster $sys is not the foundation bench"; exit 9; fi
docker exec -i $C psql -U supabase_admin -d postgres -X -P pager=off < "$1" 2>&1

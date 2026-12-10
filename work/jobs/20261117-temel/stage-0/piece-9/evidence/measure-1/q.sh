#!/bin/bash
# usage: q.sh <sqlfile>   — runs as postgres on the FOUNDATION bench only (127.0.0.1:54522), refuses another cluster
set -u
export PGPASSWORD=postgres PGHOST=127.0.0.1 PGPORT=54522 PGUSER=postgres PGDATABASE=postgres PGCONNECT_TIMEOUT=10
sys=$(psql -X -At -c "select system_identifier from pg_control_system()")
if [ "$sys" != "7713388014380769319" ]; then echo "REFUSED: cluster $sys is not the foundation bench"; exit 9; fi
psql -X -v ON_ERROR_STOP=0 -P pager=off -f "$1" 2>&1

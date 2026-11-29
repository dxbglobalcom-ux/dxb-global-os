#!/bin/bash
# usage: grant.sh "<sql>" — one statement as postgres acting as os_owner (the owner grants); logged
W=/tmp/claude-1000/-home-dxb-DxB-Global-OS/76178abf-b794-4cfb-ba4a-5e7ea16fb6df/scratchpad/p10-measure
echo "GRANT-STEP: $1" >> "$W/q4-grants-applied.log"
PGPASSWORD=postgres psql -X -h 127.0.0.1 -p 54522 -U postgres -d postgres -v ON_ERROR_STOP=1 -c "set role os_owner" -c "$1" 2>&1

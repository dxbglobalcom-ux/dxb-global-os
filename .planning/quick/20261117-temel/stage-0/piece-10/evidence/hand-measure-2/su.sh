#!/bin/bash
# The bench's superuser (supabase_admin) in database postgres, statements from stdin, echoed; only the foundation's
# database container, checked by name and project label first (as foundation/tests/snapshot/fixtures/superuser.ts).
C=supabase_db_DxB_Foundation
L=$(docker inspect --format '{{.Name}} {{index .Config.Labels "com.supabase.cli.project"}}' "$C" 2>&1)
[ "$L" = "/$C DxB_Foundation" ] || { echo "REFUSED: container is '$L'"; exit 9; }
docker exec -i "$C" psql -X -e -v ON_ERROR_STOP=0 -U supabase_admin -d postgres -P pager=off

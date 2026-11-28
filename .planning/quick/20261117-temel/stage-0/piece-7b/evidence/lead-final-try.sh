#!/bin/bash
set -u
R="/home/dxb/DxB Global OS"; W="/tmp/claude-1000/-home-dxb-DxB-Global-OS/30d46df7-5b1e-4e24-9db4-5ee830a00df0/scratchpad/7b-file"; M="/tmp/claude-1000/-home-dxb-DxB-Global-OS/30d46df7-5b1e-4e24-9db4-5ee830a00df0/scratchpad/7b-measure"
B="postgresql://postgres:<the bench's local password>@127.0.0.1:54522/postgres"
chain() { node "$R/foundation/chain/src/cli.ts" "$@"; }
echo "## fresh"; node "$R/foundation/bench/src/cli.ts" fresh 2>/dev/null | tail -1 | sed 's/sysid=[0-9]*/sysid=<n>/'
echo "## chain up (real, two files)"; chain up 2>/dev/null | tail -1
chain inventory > $W/before.inventory.txt 2>/dev/null; echo "## inventory before: $(wc -l < $W/before.inventory.txt) lines"
echo "## the file as os_owner, rolled back"
{ echo "begin; set local role os_owner;"; cat $W/0003-old-definer-functions-closed.sql; echo "rollback;"; } | psql "$B" -v ON_ERROR_STOP=0 -At 2>&1 | cut -c1-330
echo "## chain up --root (three files)"; chain up --root $W/root 2>/dev/null | tail -1
chain outside --before $W/before.inventory.txt > $W/outside.txt 2>/dev/null; echo "## outside: $(wc -l < $W/outside.txt) lines; against the helper's: $(diff -q $W/outside.txt $M/m4c-outside.txt >/dev/null && echo SAME || echo DIFFERENT)"
chain inventory > $W/after.inventory.txt 2>/dev/null
echo "## the file a second time, as the installer"; psql "$B" -v ON_ERROR_STOP=1 -At -f $W/0003-old-definer-functions-closed.sql 2>&1 | cut -c1-200
chain outside --before $W/after.inventory.txt 2>/dev/null
echo "## separation --check"; chain separation --check "$R/foundation/tests/separation/expected/real.separation.txt" 2>/dev/null | tail -1
echo "## snapshot --check"; chain snapshot --check "$R/foundation/tests/snapshot/expected/real.snapshot.txt" 2>/dev/null | tail -2
echo "## PUBLIC-open definer routines now"; psql "$B" -At -c "select count(*) from pg_proc p where p.prosecdef and exists (select from aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) a where a.grantee=0 and a.privilege_type='EXECUTE') and p.pronamespace not in ('pg_catalog'::regnamespace,'information_schema'::regnamespace)"
echo "## down"; node "$R/foundation/bench/src/cli.ts" down 2>/dev/null | tail -1
sha256sum $W/0003-old-definer-functions-closed.sql | cut -d' ' -f1

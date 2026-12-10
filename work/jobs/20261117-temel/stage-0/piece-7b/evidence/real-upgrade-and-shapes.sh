#!/usr/bin/env bash
# B85 stage 0 piece 7b, SPEC §6.4: the real chain's upgrade from real/from.txt with the three real texts checked —
# and, on a second fresh instance, the file on shapes the bench does not hold (a procedure, quoted names, an
# overloaded name with one form restricted, a routine the installer does not own). Run by the lead.
set -u
R="/home/dxb/DxB Global OS"; T="$R/foundation/tests"
S="$(mktemp -d /tmp/claude-1000/7b-upgrade-XXXXXX)"
B="postgresql://postgres:${BENCH_LOCAL_PASSWORD}@127.0.0.1:54522/postgres"
A="postgresql://supabase_admin:${BENCH_LOCAL_PASSWORD}@127.0.0.1:54522/postgres"
chain() { node "$R/foundation/chain/src/cli.ts" "$@" 2>/dev/null; }
bench() { node "$R/foundation/bench/src/cli.ts" "$@" 2>/dev/null | tail -1 | sed 's/sysid=[0-9]*/sysid=<n>/'; }
FROM="$(git -C "$R" show HEAD:foundation/tests/upgrade/real/from.txt)"
echo "== HEAD $(git -C "$R" rev-parse HEAD); from $FROM"
node --input-type=module -e 'const { chainAt } = await import(process.argv[1]); const [r, v, into] = process.argv.slice(2); console.log("chainAt", JSON.stringify(chainAt(r, v, into)));' "$R/foundation/chain/src/index.ts" "$R" "$FROM" "$S/from"
echo "== instance fresh: $(bench fresh)"
chain inventory > "$S/fresh.inventory.txt"; echo "inventory lines=$(wc -l < "$S/fresh.inventory.txt")"
echo "== chain up --root <from>"; chain up --root "$S/from" | tail -1
echo "== outside after the chain at from (the first line alone is expected)"; chain outside --before "$S/fresh.inventory.txt" | head -3
chain rows > "$S/before.rows.txt"
echo "== chain up — the delivery command"; chain up | tail -1
echo "== snapshot --check real"; chain snapshot --check "$T/snapshot/expected/real.snapshot.txt" | tail -1
echo "== rows --kept"; chain rows --kept "$S/before.rows.txt" | tail -1
echo "== outside --check real"; chain outside --before "$S/fresh.inventory.txt" --check "$T/outside/expected/real.outside.txt" | tail -1
echo "== separation --check real"; chain separation --check "$T/separation/expected/real.separation.txt" | tail -1

echo; echo "#### the shapes — a second fresh instance: $(bench fresh)"
mkdir -p "$S/two/schema"; cp "$R/db/schema/0001-roles.sql" "$R/db/schema/0002-os.sql" "$S/two/schema/"
echo "== chain up --root <the first two>"; chain up --root "$S/two" | tail -1
psql "$B" -v ON_ERROR_STOP=1 -q <<'SQL'
create schema "Sep 7b";
grant usage on schema "Sep 7b" to public;
create procedure "Sep 7b"."odd proc"(inout "n x" integer, variadic rest text[]) language plpgsql security definer as $$ begin "n x" := "n x" + 1; end $$;
grant execute on procedure "Sep 7b"."odd proc"(integer, text[]) to public;
create function "Sep 7b"."two forms"(public.vector) returns integer language sql security definer as 'select 1';
grant execute on function "Sep 7b"."two forms"(public.vector) to public;
create function "Sep 7b"."two forms"(text) returns integer language sql security definer as 'select 2';
revoke execute on function "Sep 7b"."two forms"(text) from public;
grant execute on function "Sep 7b"."two forms"(text) to authenticated;
SQL
echo "planted as the installer: exit=$?"
Q="select p.oid::regprocedure::text || ' ' || p.prokind::text || ' ' || coalesce(p.proacl::text, 'NULL') from pg_proc p where p.pronamespace = '\"Sep 7b\"'::regnamespace or p.proname = 'sep7b_not_ours' order by 1"
psql "$A" -v ON_ERROR_STOP=1 -q -c "create function public.sep7b_not_ours() returns integer language sql security definer as 'select 3'"; echo "planted as the superuser (its owner): exit=$?"
echo "-- before"; psql "$B" -At -c "$Q"
echo "== the file, with a routine the installer does not own standing open (expected: it fails, naming that one alone, and nothing changed)"
psql "$B" -v ON_ERROR_STOP=1 -At -f "$R/db/schema/0003-old-definer-functions-closed.sql" 2>&1 | cut -c1-400
echo "-- after the failure"; psql "$B" -At -c "$Q"
echo "open definer routines now: $(psql "$B" -At -c "select count(*) from pg_proc p where p.prosecdef and exists (select from aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) a where a.grantee = 0 and a.privilege_type = 'EXECUTE') and p.pronamespace not in ('pg_catalog'::regnamespace, 'information_schema'::regnamespace)")"
psql "$A" -q -c "drop function public.sep7b_not_ours()"
echo "== that routine dropped; chain up (the real chain)"; chain up | tail -1
echo "-- after the file"; psql "$B" -At -c "$Q"
echo "-- who may execute: PUBLIC, os_engine, anon, authenticated, service_role, pg_monitor"
psql "$B" -At -F ' ' -c "select p.oid::regprocedure, (select string_agg(r || '=' || has_function_privilege(r, p.oid, 'execute')::text, ' ') from unnest(array['public','os_engine','anon','authenticated','service_role','pg_monitor']) r) from pg_proc p where p.pronamespace = '\"Sep 7b\"'::regnamespace order by 1"
echo "-- the procedure, called as authenticated"; psql "$B" -At -c "begin; set local role authenticated; call \"Sep 7b\".\"odd proc\"(41, 'a', 'b'); rollback;" 2>&1 | grep -v '^BEGIN\|^SET\|^ROLLBACK'
echo "== instance down: $(bench down)"

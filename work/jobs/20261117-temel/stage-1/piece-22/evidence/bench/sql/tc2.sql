\set SHOW_CONTEXT never
set role os_owner;
\echo == desk_read with every name unquoted
create or replace function os.desk_read(run pg_catalog.uuid, budget pg_catalog.int4) returns table (
  section pg_catalog.text, position pg_catalog.int4, entry pg_catalog.int4, part pg_catalog.uuid, headline pg_catalog.text, body pg_catalog.text,
  whole pg_catalog.bool, place pg_catalog.text, why pg_catalog.text, outcome pg_catalog.text, now pg_catalog.int4, ended pg_catalog.bool,
  left_out pg_catalog.int4, desk_at pg_catalog.int4)
  language plpgsql security definer set search_path = pg_catalog, pg_temp as $door$ begin return; end $door$;
\echo [:SQLSTATE]
\echo == desk_headlines with after unquoted, position quoted
create or replace function os.desk_headlines(run pg_catalog.uuid, section pg_catalog.text, after pg_catalog.int4) returns table (
  "position" pg_catalog.int4, entry pg_catalog.int4, kind pg_catalog.text, part pg_catalog.uuid, headline pg_catalog.text, place pg_catalog.text, why pg_catalog.text,
  outcome pg_catalog.text, now pg_catalog.int4, ended pg_catalog.bool, desk_at pg_catalog.int4)
  language plpgsql security definer set search_path = pg_catalog, pg_temp as $door$ begin return; end $door$;
\echo [:SQLSTATE]
\echo == desk_read with position quoted
create or replace function os.desk_read(run pg_catalog.uuid, budget pg_catalog.int4) returns table (
  section pg_catalog.text, "position" pg_catalog.int4, entry pg_catalog.int4, part pg_catalog.uuid, headline pg_catalog.text, body pg_catalog.text,
  whole pg_catalog.bool, place pg_catalog.text, why pg_catalog.text, outcome pg_catalog.text, now pg_catalog.int4, ended pg_catalog.bool,
  left_out pg_catalog.int4, desk_at pg_catalog.int4)
  language plpgsql security definer set search_path = pg_catalog, pg_temp as $door$ begin return; end $door$;
\echo [:SQLSTATE]
\echo == desk_write, fn_desk_write, desk_open unquoted
create or replace function os.desk_write(run pg_catalog.uuid, request pg_catalog.uuid, kind pg_catalog.text, part pg_catalog.uuid, headline pg_catalog.text, body pg_catalog.text,
  replaces pg_catalog.int4, closes pg_catalog.bool, inputs pg_catalog.int4[], places pg_catalog.text[], reasons pg_catalog.text[]) returns pg_catalog.int4
  language plpgsql security definer set search_path = pg_catalog, pg_temp as $door$ begin return null; end $door$;
\echo [:SQLSTATE]
create or replace function os.fn_desk_write(job pg_catalog.uuid, from_part pg_catalog.uuid, run pg_catalog.uuid, actor pg_catalog.uuid, request pg_catalog.uuid, kind pg_catalog.text, part pg_catalog.uuid, headline pg_catalog.text, body pg_catalog.text,
  replaces pg_catalog.int4, closes pg_catalog.bool, inputs pg_catalog.int4[], places pg_catalog.text[], reasons pg_catalog.text[]) returns pg_catalog.int4
  language plpgsql security definer set search_path = pg_catalog, pg_temp as $door$ begin return null; end $door$;
\echo [:SQLSTATE]
create or replace function os.desk_open(run pg_catalog.uuid, entry pg_catalog.int4) returns table (kind pg_catalog.text, part pg_catalog.uuid, from_part pg_catalog.uuid, outcome pg_catalog.text,
  written_at pg_catalog.timestamptz, headline pg_catalog.text, body pg_catalog.text, replaces pg_catalog.int4, replaced_by pg_catalog.int4, closes pg_catalog.bool,
  inputs pg_catalog.int4[], places pg_catalog.text[], reasons pg_catalog.text[])
  language plpgsql security definer set search_path = pg_catalog, pg_temp as $door$ begin return; end $door$;
\echo [:SQLSTATE]
revoke all on function os.desk_read(uuid,int4), os.desk_headlines(uuid,text,int4), os.desk_write(uuid,uuid,text,uuid,text,text,int4,bool,int4[],text[],text[]), os.desk_open(uuid,int4),
  os.fn_desk_write(uuid,uuid,uuid,uuid,uuid,text,uuid,text,text,int4,bool,int4[],text[],text[]) from public;
grant execute on function os.desk_read(uuid,int4), os.desk_headlines(uuid,text,int4), os.desk_write(uuid,uuid,text,uuid,text,text,int4,bool,int4[],text[],text[]), os.desk_open(uuid,int4) to os_engine;
\echo == what the catalogue prints (the snapshot's own functions)
select p.oid::regprocedure::text as routine, pg_get_function_arguments(p.oid) as arguments, pg_get_function_identity_arguments(p.oid) as identity, pg_get_function_result(p.oid) as result
  from pg_proc p where p.pronamespace='os'::regnamespace and p.proname like '%desk%' order by 1;

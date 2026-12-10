\set VERBOSITY default
\echo ######## E0 grants as postgres: what is accepted
begin;
\echo -- grant usage on schema realtime to os_owner
grant usage on schema realtime to os_owner;
select nspacl from pg_namespace where nspname='realtime';
\echo -- grant insert on realtime.messages to os_owner
grant insert on realtime.messages to os_owner;
\echo -- grant execute on realtime.send to os_owner
grant execute on function realtime.send(jsonb,text,text,boolean) to os_owner;
select relacl from pg_class where oid='realtime.messages'::regclass;
select proacl from pg_proc where oid='realtime.send(jsonb,text,text,boolean)'::regprocedure;
rollback;
begin;
\echo -- same three after set role supabase_realtime_admin
set local role supabase_realtime_admin;
grant usage on schema realtime to os_owner;
grant insert on realtime.messages to os_owner;
grant execute on function realtime.send(jsonb,text,text,boolean) to os_owner;
reset role;
select nspacl from pg_namespace where nspname='realtime';
select relacl from pg_class where oid='realtime.messages'::regclass;
select proacl from pg_proc where oid='realtime.send(jsonb,text,text,boolean)'::regprocedure;
rollback;
\echo ######## E1 no grants at all
begin;
set local role os_owner;
create function os.probe_send(mark text) returns void language plpgsql security definer set search_path = '' as $door$
begin
  perform realtime.send(pg_catalog.jsonb_build_object('mark', mark), 'probe', 'os:probe', true);
end $door$;
revoke all on function os.probe_send(text) from public;
grant execute on function os.probe_send(text) to os_engine;
reset role;
select count(*) before from realtime.messages;
select os.probe_send('e1');
select count(*) after from realtime.messages;
rollback;
\echo ######## E2 INSERT only (no USAGE)
begin;
set local role os_owner;
create function os.probe_send(mark text) returns void language plpgsql security definer set search_path = '' as $door$
begin
  perform realtime.send(pg_catalog.jsonb_build_object('mark', mark), 'probe', 'os:probe', true);
end $door$;
revoke all on function os.probe_send(text) from public;
grant execute on function os.probe_send(text) to os_engine;
reset role;
grant insert on realtime.messages to os_owner;
select os.probe_send('e2');
select count(*) after from realtime.messages where payload->>'mark'='e2';
rollback;
\echo ######## E3 membership in authenticated for os_owner (postgres holds admin option)
begin;
grant authenticated to os_owner;
select r.rolname, m.inherit_option, m.set_option, pg_get_userbyid(m.grantor) from pg_auth_members m join pg_roles r on r.oid=m.roleid where m.member='os_owner'::regrole;
rollback;

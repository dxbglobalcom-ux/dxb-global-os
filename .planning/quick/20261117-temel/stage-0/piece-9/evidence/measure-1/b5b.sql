\set VERBOSITY default
\echo ######## E1 no grants at all (called as os_owner; inside the definer current_user is os_owner either way)
begin;
set local role os_owner;
create function os.probe_send(mark text) returns void language plpgsql security definer set search_path = '' as $door$
begin
  perform realtime.send(pg_catalog.jsonb_build_object('mark', mark), 'probe', 'os:probe', true);
end $door$;
revoke all on function os.probe_send(text) from public;
grant execute on function os.probe_send(text) to os_engine;
reset role;
\set m e1
set local role os_owner; select os.probe_send(:'m'); reset role;
select count(*) landed from realtime.messages where payload->>'mark'='e1';
rollback;
\echo ######## E2 INSERT on messages only (no USAGE on realtime)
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
\set m e2
set local role os_owner; select os.probe_send(:'m'); reset role;
rollback;
\echo ######## E3 grant authenticated to os_owner with inherit true (postgres holds admin option on authenticated)
begin;
set local role os_owner;
create function os.probe_send(mark text) returns void language plpgsql security definer set search_path = '' as $door$
begin
  perform realtime.send(pg_catalog.jsonb_build_object('mark', mark), 'probe', 'os:probe', true);
end $door$;
revoke all on function os.probe_send(text) from public;
grant execute on function os.probe_send(text) to os_engine;
reset role;
grant authenticated to os_owner with inherit true;
\set m e3
set local role os_owner; select os.probe_send(:'m'); reset role;
select count(*) landed_no_insert_policy from realtime.messages where payload->>'mark'='e3';
rollback;
\echo ######## E4 authenticated membership + insert policy for os:% to authenticated
begin;
set local role os_owner;
create function os.probe_send(mark text) returns void language plpgsql security definer set search_path = '' as $door$
begin
  perform realtime.send(pg_catalog.jsonb_build_object('mark', mark), 'probe', 'os:probe', true);
end $door$;
revoke all on function os.probe_send(text) from public;
grant execute on function os.probe_send(text) to os_engine;
reset role;
grant authenticated to os_owner with inherit true;
create policy os_send_probe on realtime.messages for insert to authenticated with check (topic like 'os:%' and extension = 'broadcast');
\set m e4
set local role os_owner; select os.probe_send(:'m'); reset role;
select count(*) landed from realtime.messages where payload->>'mark'='e4';
rollback;
\echo ######## E5 authenticated membership + insert policy to os_owner (policy names os_owner)
begin;
set local role os_owner;
create function os.probe_send(mark text) returns void language plpgsql security definer set search_path = '' as $door$
begin
  perform realtime.send(pg_catalog.jsonb_build_object('mark', mark), 'probe', 'os:probe', true);
end $door$;
revoke all on function os.probe_send(text) from public;
grant execute on function os.probe_send(text) to os_engine;
reset role;
grant authenticated to os_owner with inherit true;
create policy os_send_probe on realtime.messages for insert to os_owner with check (topic like 'os:%' and extension = 'broadcast');
\set m e5
set local role os_owner; select os.probe_send(:'m'); reset role;
select count(*) landed from realtime.messages where payload->>'mark'='e5';
rollback;
\echo ######## E6 grant supabase_realtime_admin to os_owner
begin;
grant supabase_realtime_admin to os_owner;
rollback;
\echo ######## E7 grant service_role to os_owner (bypassrls attr is not inherited)
begin;
set local role os_owner;
create function os.probe_send(mark text) returns void language plpgsql security definer set search_path = '' as $door$
begin
  perform realtime.send(pg_catalog.jsonb_build_object('mark', mark), 'probe', 'os:probe', true);
end $door$;
revoke all on function os.probe_send(text) from public;
grant execute on function os.probe_send(text) to os_engine;
reset role;
grant service_role to os_owner with inherit true;
\set m e7
set local role os_owner; select os.probe_send(:'m'); reset role;
select count(*) landed from realtime.messages where payload->>'mark'='e7';
rollback;
\echo ######## E8 grant anon to os_owner with inherit true + insert policy to os_owner
begin;
set local role os_owner;
create function os.probe_send(mark text) returns void language plpgsql security definer set search_path = '' as $door$
begin
  perform realtime.send(pg_catalog.jsonb_build_object('mark', mark), 'probe', 'os:probe', true);
end $door$;
revoke all on function os.probe_send(text) from public;
grant execute on function os.probe_send(text) to os_engine;
reset role;
grant anon to os_owner with inherit true;
create policy os_send_probe on realtime.messages for insert to os_owner with check (topic like 'os:%' and extension = 'broadcast');
\set m e8
set local role os_owner; select os.probe_send(:'m'); reset role;
select count(*) landed from realtime.messages where payload->>'mark'='e8';
rollback;
\echo ######## E9 alter function realtime.send / alter schema realtime as postgres
begin;
alter function realtime.send(jsonb,text,text,boolean) security definer;
rollback;
begin;
grant usage on schema realtime to os_owner with grant option;
rollback;
begin;
\echo -- may postgres disable RLS on realtime.messages (inherits the owner)?
alter table realtime.messages disable row level security;
rollback;

\echo == owner of pg_notify and advisory functions
select oid::regprocedure, pg_get_userbyid(proowner) from pg_proc where proname in ('pg_notify','pg_advisory_xact_lock') order by 1;
\echo == functions realtime.send body names (no advisory lock in body; see a1-catalogue.out)
select prosrc ~* 'advisory' uses_advisory, prosrc ~* 'pg_notify' uses_notify from pg_proc where oid='realtime.send(jsonb,text,text,boolean)'::regprocedure;
\echo ######## B6 revoke pg_notify / advisory lock EXECUTE from PUBLIC as postgres
begin;
revoke execute on function pg_catalog.pg_notify(text,text) from public;
revoke execute on function pg_catalog.pg_advisory_xact_lock(bigint) from public;
select oid::regprocedure, proacl from pg_proc where proname in ('pg_notify','pg_advisory_xact_lock');
rollback;
\echo ######## B6b same via set role supabase_realtime_admin
begin; set local role supabase_realtime_admin; revoke execute on function pg_catalog.pg_notify(text,text) from public; rollback;
\echo ######## B6c the send with os_owner on the anon path, after the attempted revokes (in one tx)
begin;
revoke execute on function pg_catalog.pg_notify(text,text) from public;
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
set local role os_owner; select os.probe_send('b6c'); reset role;
select count(*) landed from realtime.messages where payload->>'mark'='b6c';
rollback;

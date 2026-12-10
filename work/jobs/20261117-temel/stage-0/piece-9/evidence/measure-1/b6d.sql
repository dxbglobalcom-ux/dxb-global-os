\echo ######## B6d as supabase_admin in a rolled-back tx: PUBLIC loses pg_notify and advisory locks; then the send as os_owner and notify as os_engine
begin;
revoke execute on function pg_catalog.pg_notify(text,text) from public;
revoke execute on function pg_catalog.pg_advisory_xact_lock(bigint) from public;
revoke execute on function pg_catalog.pg_advisory_lock(bigint) from public;
select oid::regprocedure, proacl from pg_proc where proname in ('pg_notify','pg_advisory_xact_lock','pg_advisory_lock') order by 1;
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
set local role os_engine;
select current_user, has_function_privilege('pg_catalog.pg_notify(text,text)','EXECUTE') os_engine_may_notify;
select os.probe_send('b6d');
reset role;
select count(*) landed from realtime.messages where payload->>'mark'='b6d';
savepoint s1;
set local role os_engine;
\echo -- pg_notify as os_engine with PUBLIC revoked
select pg_notify('os_wake','x');
rollback to savepoint s1;
set local role os_engine;
\echo -- NOTIFY statement as os_engine with PUBLIC revoked
notify os_wake, 'y';
reset role;
\echo -- grant pg_notify to os_engine by name, then pg_notify as os_engine
grant execute on function pg_catalog.pg_notify(text,text) to os_engine;
set local role os_engine;
select pg_notify('os_wake','z');
reset role;
rollback;

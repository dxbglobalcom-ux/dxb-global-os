\echo == 1a trial door, as a door of os is made
begin;
set role os_owner;
create function os.trial_send(topic text, event text, payload jsonb) returns void
  language plpgsql security definer set search_path = ''
as $door$ begin perform os_broadcast.send(topic, event, payload); end $door$;
revoke all on function os.trial_send(text, text, jsonb) from public;
grant execute on function os.trial_send(text, text, jsonb) to os_engine;
reset role;
commit;
select oid::regprocedure, pg_get_userbyid(proowner), prosecdef, proconfig, proacl from pg_proc where proname='trial_send';

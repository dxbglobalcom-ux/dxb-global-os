\echo == trial doors, made by the installer as a real door of os is made (set role os_owner, then the text)
select version();
begin;
set role os_owner;
create function os.trial_look() returns void
  language plpgsql security definer set search_path = ''
as $door$
begin
  perform os_broadcast.send('os:probe', 'look', '{"mark":"m2-bridge"}'::jsonb);
end
$door$;
revoke all on function os.trial_look() from public;
grant execute on function os.trial_look() to os_engine;
-- a second trial door that passes what it is given, for the refusals and the client trials
create function os.trial_send(topic text, event text, payload jsonb) returns void
  language plpgsql security definer set search_path = ''
as $door$
begin
  perform os_broadcast.send(topic, event, payload);
end
$door$;
revoke all on function os.trial_send(text, text, jsonb) from public;
grant execute on function os.trial_send(text, text, jsonb) to os_engine;
reset role;
commit;
select oid::regprocedure, pg_get_userbyid(proowner), prosecdef, proconfig, proacl from pg_proc where pronamespace='os'::regnamespace order by 1;

\echo == 2b trial doors of os_owner calling os.broadcast: the new way (qualified types, search_path pg_catalog, pg_temp) and the old way (bare types, search_path '')
begin;
set role os_owner;
create function os.trial_send(topic pg_catalog.text, event pg_catalog.text, payload pg_catalog.jsonb) returns void
  language plpgsql security definer set search_path = pg_catalog, pg_temp
as $door$ begin perform os.broadcast(topic, event, payload); end $door$;
revoke all on function os.trial_send(pg_catalog.text, pg_catalog.text, pg_catalog.jsonb) from public;
grant execute on function os.trial_send(pg_catalog.text, pg_catalog.text, pg_catalog.jsonb) to os_engine;
create function os.trial_send_old(topic text, event text, payload jsonb) returns void
  language plpgsql security definer set search_path = ''
as $door$ begin perform os.broadcast(topic, event, payload); end $door$;
revoke all on function os.trial_send_old(text, text, jsonb) from public;
grant execute on function os.trial_send_old(text, text, jsonb) to os_engine;
reset role;
commit;
select oid::regprocedure, pg_get_userbyid(proowner), prosecdef, proconfig, proacl from pg_proc where proname like 'trial_send%' order by 1;

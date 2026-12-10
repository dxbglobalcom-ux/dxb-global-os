\echo == an extra old-way door whose BODY declares a bare-typed variable (to see whether the rule reaches body declarations)
begin;
set role os_owner;
create function os.trial_send_old_var(topic text, event text, payload jsonb) returns void
  language plpgsql security definer set search_path = ''
as $door$ declare p jsonb := payload; begin perform os.broadcast(topic, event, p); end $door$;
revoke all on function os.trial_send_old_var(text, text, jsonb) from public;
grant execute on function os.trial_send_old_var(text, text, jsonb) to os_engine;
reset role;
commit;
select oid::regprocedure, pg_get_userbyid(proowner), proconfig, proacl from pg_proc where proname like 'trial_send%' order by 1;

begin;
set role os_owner;
create function os.trial_send_sp_var(topic text, event text, payload jsonb) returns void
  language plpgsql security definer set search_path = pg_catalog, pg_temp
as $door$ declare p jsonb := payload; begin perform os.broadcast(topic, event, p); end $door$;
revoke all on function os.trial_send_sp_var(text, text, jsonb) from public;
grant execute on function os.trial_send_sp_var(text, text, jsonb) to os_engine;
reset role;
commit;

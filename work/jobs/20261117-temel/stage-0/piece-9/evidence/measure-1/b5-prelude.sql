set local role os_owner;
create function os.probe_send(mark text) returns void language plpgsql security definer set search_path = '' as $door$
begin
  perform realtime.send(pg_catalog.jsonb_build_object('mark', mark), 'probe', 'os:probe', true);
end $door$;
revoke all on function os.probe_send(text) from public;
grant execute on function os.probe_send(text) to os_engine;
reset role;

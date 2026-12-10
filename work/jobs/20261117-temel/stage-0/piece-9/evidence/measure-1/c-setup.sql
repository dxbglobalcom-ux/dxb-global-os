\echo == committed setup for B5 real-login call, B7 and C (instance is destroyed at the end)
begin;
grant anon to os_owner with inherit true;
set local role os_owner;
create function os.probe_send(topic text, mark text, priv boolean) returns void language plpgsql security definer set search_path = '' as $door$
begin
  perform realtime.send(pg_catalog.jsonb_build_object('mark', mark), 'probe', topic, priv);
end $door$;
revoke all on function os.probe_send(text, text, boolean) from public;
grant execute on function os.probe_send(text, text, boolean) to os_engine;
reset role;
create policy os_probe_send on realtime.messages for insert to os_owner with check (topic like 'os:%' and extension = 'broadcast');
create policy os_probe_read on realtime.messages for select to authenticated using (realtime.topic() like 'os:%' and extension = 'broadcast');
commit;
select polname, polcmd, polroles::regrole[], pg_get_expr(polqual, polrelid) q, pg_get_expr(polwithcheck, polrelid) wc from pg_policy where polrelid='realtime.messages'::regclass order by 1;
select oid::regprocedure, pg_get_userbyid(proowner), prosecdef, proconfig, proacl from pg_proc where proname='probe_send';

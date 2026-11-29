\set VERBOSITY verbose
begin;
\echo == 4a create policy as postgres directly
select current_user, session_user;
create policy os_probe_read on realtime.messages for select to authenticated using ((select realtime.topic()) like 'os:%' and extension = 'broadcast');
select polname, polcmd, polroles::regrole[], pg_get_expr(polqual, polrelid) from pg_policy where polrelid='realtime.messages'::regclass order by 1;
\echo == 4b drop it as postgres
drop policy os_probe_read on realtime.messages;
\echo == 4c create via set role supabase_realtime_admin
set local role supabase_realtime_admin;
select current_user;
create policy os_probe_read2 on realtime.messages for select to authenticated using (realtime.topic() like 'os:%');
reset role;
\echo == 4d drop the set-role one as postgres
drop policy os_probe_read2 on realtime.messages;
\echo == 4e as os_owner (set role) create policy
set local role os_owner;
create policy os_probe_read3 on realtime.messages for select to authenticated using (true);
rollback;
\echo == 4f alter existing old policy as postgres (rolled back)
begin;
alter policy dxb_ceo_broadcast_read on realtime.messages using (true);
rollback;
\echo == 4g policies after rollback
select polname from pg_policy where polrelid='realtime.messages'::regclass;
\echo == 4h does postgres own any policy concept: pg_policy columns
select attname from pg_attribute where attrelid='pg_policy'::regclass and attnum>0 order by attnum;

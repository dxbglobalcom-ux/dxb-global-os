\echo == postgres attributes
select rolname, rolsuper, rolinherit, rolcreaterole, rolcreatedb, rolcanlogin, rolreplication, rolbypassrls from pg_roles where rolname in ('postgres','supabase_admin','supabase_realtime_admin','os_owner','os_engine','authenticated','anon','service_role') order by 1;
\echo == memberships of postgres (role granted -> postgres)
select r.rolname granted_role, m.admin_option, m.inherit_option, m.set_option, pg_get_userbyid(m.grantor) grantor from pg_auth_members m join pg_roles r on r.oid=m.roleid where m.member='postgres'::regrole order by 1;
\echo == who is member of supabase_realtime_admin / os_owner
select r.rolname role, u.rolname member, m.inherit_option, m.set_option, m.admin_option from pg_auth_members m join pg_roles r on r.oid=m.roleid join pg_roles u on u.oid=m.member where r.rolname in ('supabase_realtime_admin','os_owner','supabase_admin') order by 1,2;
\echo == memberships of os_owner and os_engine (what they are members of)
select u.rolname member, r.rolname of_role from pg_auth_members m join pg_roles r on r.oid=m.roleid join pg_roles u on u.oid=m.member where u.rolname like 'os\_%' order by 1,2;
\echo == pg_has_role checks
select pg_has_role('postgres','supabase_realtime_admin','SET') set_rt, pg_has_role('postgres','supabase_realtime_admin','USAGE') usage_rt, pg_has_role('postgres','supabase_realtime_admin','MEMBER') mem_rt,
       pg_has_role('postgres','supabase_admin','SET') set_sa, pg_has_role('postgres','supabase_admin','MEMBER') mem_sa,
       pg_has_role('postgres','os_owner','SET') set_oo, pg_has_role('postgres','os_owner','USAGE') usage_oo;
\echo == privilege matrix
select r as role,
  has_schema_privilege(r,'realtime','USAGE') rt_usage,
  has_schema_privilege(r,'realtime','CREATE') rt_create,
  has_table_privilege(r,'realtime.messages','SELECT') msg_select,
  has_table_privilege(r,'realtime.messages','INSERT') msg_insert,
  has_function_privilege(r,'realtime.send(jsonb,text,text,boolean)','EXECUTE') send_exec,
  has_function_privilege(r,'realtime.topic()','EXECUTE') topic_exec,
  has_function_privilege(r,'pg_catalog.pg_notify(text,text)','EXECUTE') notify_exec,
  has_function_privilege(r,'pg_catalog.gen_random_uuid()','EXECUTE') uuid_exec
from unnest(array['postgres','os_owner','os_engine','authenticated','anon','service_role']) r;
\echo == pg_notify acl and advisory lock acls
select oid::regprocedure, proacl from pg_proc where proname in ('pg_notify','pg_advisory_xact_lock','pg_try_advisory_xact_lock','pg_advisory_lock') order by 1;
\echo == ownership of the policy table and the relation for policies
select polname, polrelid::regclass, pg_get_userbyid((select relowner from pg_class where oid=polrelid)) table_owner from pg_policy where polrelid='realtime.messages'::regclass;
\echo == database PUBLIC grants
select datname, datacl from pg_database where datname='postgres';

-- Piece 7b, the lead's measurement of the company's database, SELECT only, 2026-11-28 (role dxb_gateway).
select 'engine', current_database(), current_user, (select count(*) from public.agents), (select string_agg(distinct status,',') from public.agents);
select 'definer routines outside the system schemas', count(*), 'PUBLIC may execute', count(*) filter (where exists (select from aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) a where a.grantee=0 and a.privilege_type='EXECUTE'))
  from pg_proc p join pg_namespace n on n.oid=p.pronamespace where p.prosecdef and n.nspname not in ('pg_catalog','information_schema');
select 'by schema', n.nspname, count(*) from pg_proc p join pg_namespace n on n.oid=p.pronamespace where p.prosecdef and n.nspname not in ('pg_catalog','information_schema') group by 2 order by 2;
select 'PUBLIC temp on the database', has_database_privilege('public', current_database(), 'TEMP');
select 'PUBLIC usage on schema', nspname, has_schema_privilege('public', oid, 'USAGE') from pg_namespace where nspname in ('public','net','pgboss','auth','realtime') order by 2;
select 'default acl f', pg_get_userbyid(defaclrole), case when defaclnamespace=0 then '*' else defaclnamespace::regnamespace::text end, defaclacl from pg_default_acl where defaclobjtype='f' order by 2,3;
select 'default acl f, global rows', count(*) from pg_default_acl where defaclobjtype='f' and defaclnamespace=0;
select 'b64 applied here (public.actor_effective_role stands)', to_regprocedure('public.actor_effective_role()') is not null;
select 'roles not pg_', count(*), string_agg(rolname, ',' order by rolname) from pg_roles where rolname not like 'pg\_%';
select 'definer in public: holders of EXECUTE by name', (p.prorettype::regtype::text='trigger') as returns_trigger, count(*),
       (select string_agg(pg_get_userbyid(a.grantee), ',' order by pg_get_userbyid(a.grantee)) from aclexplode(p.proacl) a where a.privilege_type='EXECUTE') as holders
  from pg_proc p where p.pronamespace='public'::regnamespace and p.prosecdef group by 2,4 order by 2,3 desc;
select 'the 22 of the bench, here', p.oid::regprocedure, (select string_agg(pg_get_userbyid(a.grantee), ',' order by pg_get_userbyid(a.grantee)) from aclexplode(p.proacl) a where a.privilege_type='EXECUTE')
  from pg_proc p where p.pronamespace='public'::regnamespace and p.prosecdef and (p.prorettype::regtype::text='trigger' or p.proname in ('fn_org_actor','fn_setting_numeric')) order by 2;

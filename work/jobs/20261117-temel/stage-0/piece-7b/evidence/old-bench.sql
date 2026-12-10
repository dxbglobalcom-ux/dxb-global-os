select 'engine', current_user, inet_server_port(), (select count(*) from public.agents);
select 'definer outside system schemas', count(*), count(*) filter (where exists (select from aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) a where a.grantee=0 and a.privilege_type='EXECUTE')) as public_may_execute
  from pg_proc p join pg_namespace n on n.oid=p.pronamespace where p.prosecdef and n.nspname not in ('pg_catalog','information_schema');
select 'PUBLIC temp', has_database_privilege('public', current_database(), 'TEMP'), 'PUBLIC usage net', has_schema_privilege('public','net','USAGE');
select 'default acl f', pg_get_userbyid(defaclrole), case when defaclnamespace=0 then '*' else defaclnamespace::regnamespace::text end, left(defaclacl::text,160) from pg_default_acl where defaclobjtype='f' and pg_get_userbyid(defaclrole)='postgres' order by 3;

-- @ !begin
begin;
-- @ who
select current_user, session_user;
-- @ create in public and in a scratch schema
create function public.m7b_born_public() returns int language sql security definer as 'select 1';
create schema m7b_scratch;
create function m7b_scratch.m7b_born_scratch() returns int language sql security definer as 'select 1';
-- @ born ACL: fn | proacl | effective ACL | PUBLIC may execute
select p.oid::regprocedure::text, coalesce(p.proacl::text, 'NULL'), coalesce(p.proacl, acldefault('f', p.proowner))::text,
       exists (select from aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) a where a.grantee = 0 and a.privilege_type = 'EXECUTE'),
       has_function_privilege('os_engine', p.oid, 'execute') as os_engine_may
  from pg_proc p where p.proname in ('m7b_born_public','m7b_born_scratch') order by 1;
-- @ !rollback
rollback;
-- @ after rollback: the two gone?
select count(*) from pg_proc where proname in ('m7b_born_public','m7b_born_scratch');
select count(*) from pg_namespace where nspname = 'm7b_scratch';
-- @ pg_default_acl rows of type f: role | schema (- = global) | acl
select pg_get_userbyid(d.defaclrole), coalesce(d.defaclnamespace::regnamespace::text, '- (global)'), d.defaclacl::text
  from pg_default_acl d where d.defaclobjtype = 'f' order by 1, 2;
-- @ schemas holding old definer functions: schema | schema owner | function owners | definer count
select n.nspname, pg_get_userbyid(n.nspowner), string_agg(distinct pg_get_userbyid(p.proowner), ','), count(*)
  from pg_proc p join pg_namespace n on n.oid = p.pronamespace
 where p.prosecdef and n.nspname not in ('pg_catalog','information_schema','os','os_chain') group by 1, 2 order by 1;
-- @ per owner role: global f default present? | PUBLIC kept by global default? | schema-level f rows
select r.rolname,
       exists (select from pg_default_acl d where d.defaclrole = r.oid and d.defaclobjtype = 'f' and d.defaclnamespace = 0) as has_global_f,
       coalesce((select exists (select from aclexplode(d.defaclacl) a where a.grantee = 0 and a.privilege_type = 'EXECUTE') from pg_default_acl d where d.defaclrole = r.oid and d.defaclobjtype = 'f' and d.defaclnamespace = 0), true) as born_with_public_globally,
       (select string_agg(d.defaclnamespace::regnamespace::text || '=' || d.defaclacl::text, ' ; ') from pg_default_acl d where d.defaclrole = r.oid and d.defaclobjtype = 'f' and d.defaclnamespace <> 0) as schema_rows
  from pg_roles r where r.rolname in ('postgres','supabase_admin','pgbouncer','pg_database_owner','os_owner') order by 1;
-- @ CREATE on those schemas: schema | roles with CREATE (not pg_)
select n.nspname, string_agg(r.rolname, ',' order by r.rolname) from pg_namespace n cross join pg_roles r
 where n.nspname in ('public','net','pgbouncer','supabase_functions','vault') and not r.rolname like 'pg\_%' and has_schema_privilege(r.oid, n.oid, 'CREATE') group by 1 order by 1;

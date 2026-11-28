-- @ who
select current_user, session_user, (select count(*) from pg_roles where rolname not like 'pg\_%') as roles_not_pg;
-- @ definer routines PUBLIC may execute: schema | spelled | prokind | rettype | owner | proacl_null | exec_grantees(grantee<-grantor) | postgres_may_act_as_owner | os_owner_may_act_as_owner | candidate_selects | why_not
with f as (
  select p.oid, n.nspname, n.nspowner, p.proname, p.prokind, p.prorettype, p.proowner, p.proacl,
         coalesce(p.proacl, acldefault('f', p.proowner)) as eff
    from pg_proc p join pg_namespace n on n.oid = p.pronamespace
   where p.prosecdef and n.nspname not in ('pg_catalog','information_schema')
     and exists (select from aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) a where a.grantee = 0 and a.privilege_type = 'EXECUTE'))
select f.nspname,
       format('%I(%s)', f.proname, pg_get_function_identity_arguments(f.oid)),
       f.prokind, f.prorettype::regtype::text, pg_get_userbyid(f.proowner),
       f.proacl is null,
       (select string_agg(case when a.grantee = 0 then 'PUBLIC' else pg_get_userbyid(a.grantee) end || '<-' || pg_get_userbyid(a.grantor), ',' order by 1)
          from aclexplode(f.eff) a where a.privilege_type = 'EXECUTE'),
       pg_has_role('postgres', f.proowner, 'usage'),
       case when to_regrole('os_owner') is null then null else pg_has_role('os_owner', f.proowner, 'usage') end,
       (f.nspname not in ('os','os_chain') and f.nspowner is distinct from to_regrole('os_owner') and pg_has_role(f.proowner,'usage')),
       concat_ws(';', case when f.nspname in ('os','os_chain') then 'new-side schema' end,
                      case when f.nspowner = to_regrole('os_owner') then 'schema owned by os_owner' end,
                      case when not pg_has_role(f.proowner,'usage') then 'current_user cannot act as owner '||pg_get_userbyid(f.proowner) end)
  from f order by 1, 2;
-- @ count by schema: schema | total | selected | not selected
with f as (
  select n.nspname, n.nspowner, p.proowner from pg_proc p join pg_namespace n on n.oid = p.pronamespace
   where p.prosecdef and n.nspname not in ('pg_catalog','information_schema')
     and exists (select from aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) a where a.grantee = 0 and a.privilege_type = 'EXECUTE'))
select nspname, count(*),
       count(*) filter (where nspname not in ('os','os_chain') and nspowner is distinct from to_regrole('os_owner') and pg_has_role(proowner,'usage')),
       count(*) filter (where not (nspname not in ('os','os_chain') and nspowner is distinct from to_regrole('os_owner') and pg_has_role(proowner,'usage')))
  from f group by 1 union all
select 'TOTAL', count(*),
       count(*) filter (where nspname not in ('os','os_chain') and nspowner is distinct from to_regrole('os_owner') and pg_has_role(proowner,'usage')),
       count(*) filter (where not (nspname not in ('os','os_chain') and nspowner is distinct from to_regrole('os_owner') and pg_has_role(proowner,'usage')))
  from f order by 1;
-- @ all definer routines outside pg_catalog/information_schema (any ACL), by schema: schema | definer total | PUBLIC-executable
select n.nspname, count(*), count(*) filter (where exists (select from aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) a where a.grantee = 0 and a.privilege_type = 'EXECUTE'))
  from pg_proc p join pg_namespace n on n.oid = p.pronamespace
 where p.prosecdef and n.nspname not in ('pg_catalog','information_schema') group by 1 order by 1;

-- @ supabase_functions_admin / pgbouncer f default rows (any schema)
select r.rolname, count(d.*) from pg_roles r left join pg_default_acl d on d.defaclrole = r.oid and d.defaclobjtype = 'f' where r.rolname in ('supabase_functions_admin','pgbouncer') group by 1;
-- @ the 22: pg_describe_object of dependency on schema creation order — oid range of the 22 vs the oid of the postgres global default row
select min(p.oid), max(p.oid), (select oid from pg_default_acl where defaclrole='postgres'::regrole and defaclobjtype='f' and defaclnamespace=0) as global_row_oid,
       (select oid from pg_default_acl where defaclrole='postgres'::regrole and defaclobjtype='f' and defaclnamespace='public'::regnamespace) as public_row_oid
  from pg_proc p where p.pronamespace='public'::regnamespace and p.prosecdef;
-- @ public definer functions: proacl NULL vs stored
select (p.proacl is null), count(*) from pg_proc p where p.pronamespace='public'::regnamespace and p.prosecdef group by 1;

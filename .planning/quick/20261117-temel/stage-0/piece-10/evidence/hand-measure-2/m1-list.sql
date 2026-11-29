-- The 21 advisory-lock functions of pg_catalog and pg_notify(text,text): identity, owner, ACL, and who may call them.
select p.oid::pg_catalog.regprocedure as fn, pg_catalog.pg_get_userbyid(p.proowner) as owner,
       coalesce(p.proacl::text, '<null = default: PUBLIC EXECUTE>') as proacl,
       pg_catalog.has_function_privilege('public', p.oid, 'EXECUTE') as public_x,
       pg_catalog.has_function_privilege('postgres', p.oid, 'EXECUTE') as postgres_x,
       pg_catalog.has_function_privilege('os_owner', p.oid, 'EXECUTE') as owner_x,
       pg_catalog.has_function_privilege('os_engine', p.oid, 'EXECUTE') as engine_x
from pg_catalog.pg_proc p
where p.pronamespace = 'pg_catalog'::regnamespace
  and (p.proname like 'pg\_advisory\_%' or p.proname like 'pg\_try\_advisory\_%' or p.oid = 'pg_catalog.pg_notify(text,text)'::pg_catalog.regprocedure)
order by 1;
select count(*) filter (where p.proname <> 'pg_notify') as advisory, count(*) as all_22
from pg_catalog.pg_proc p
where p.pronamespace = 'pg_catalog'::regnamespace
  and (p.proname like 'pg\_advisory\_%' or p.proname like 'pg\_try\_advisory\_%' or p.oid = 'pg_catalog.pg_notify(text,text)'::pg_catalog.regprocedure);
select rolname, rolsuper from pg_catalog.pg_roles where rolname in ('postgres','supabase_admin','os_owner','os_engine') order by 1;

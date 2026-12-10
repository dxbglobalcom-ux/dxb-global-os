\echo == schema USAGE/CREATE on os_clock
select r, has_schema_privilege(r,'os_clock','USAGE') usage, has_schema_privilege(r,'os_clock','CREATE') "create" from unnest(array['public','anon','authenticated','service_role','os_engine','os_executor','os_intake','os_reader']) r;
\echo == table rights by role (any of select/insert/update/delete/truncate/references/trigger) — listed only where true
select r, c.relname, array_remove(array[
  case when has_table_privilege(r, c.oid, 'SELECT') then 'SELECT' end, case when has_table_privilege(r, c.oid, 'INSERT') then 'INSERT' end,
  case when has_table_privilege(r, c.oid, 'UPDATE') then 'UPDATE' end, case when has_table_privilege(r, c.oid, 'DELETE') then 'DELETE' end,
  case when has_table_privilege(r, c.oid, 'TRUNCATE') then 'TRUNCATE' end, case when has_table_privilege(r, c.oid, 'REFERENCES') then 'REFERENCES' end,
  case when has_table_privilege(r, c.oid, 'TRIGGER') then 'TRIGGER' end], null) privs
from unnest(array['public','anon','authenticated','service_role','os_engine','os_executor','os_intake','os_reader']) r, pg_class c
where c.relnamespace='os_clock'::regnamespace and c.relkind in ('r','p')
  and (has_table_privilege(r, c.oid, 'SELECT') or has_table_privilege(r, c.oid, 'INSERT') or has_table_privilege(r, c.oid, 'UPDATE') or has_table_privilege(r, c.oid, 'DELETE') or has_table_privilege(r, c.oid, 'TRUNCATE') or has_table_privilege(r, c.oid, 'REFERENCES') or has_table_privilege(r, c.oid, 'TRIGGER'))
order by 1,2;
\echo == EXECUTE on os_clock functions by role (true only)
select r, p.proname, p.prosecdef from unnest(array['public','anon','authenticated','service_role','os_engine','os_executor','os_intake','os_reader']) r, pg_proc p where p.pronamespace='os_clock'::regnamespace and has_function_privilege(r, p.oid, 'EXECUTE') order by 1,2;
\echo == USAGE on the type job_state by role
select r, has_type_privilege(r, 'os_clock.job_state', 'USAGE') from unnest(array['public','anon','authenticated','service_role','os_engine']) r;
\echo == raw ACLs (schema, relations with an ACL, functions, type)
select 'schema' k, nspname n, nspacl::text acl from pg_namespace where nspname='os_clock'
union all select 'rel', relname, relacl::text from pg_class where relnamespace='os_clock'::regnamespace and relacl is not null
union all select 'func', proname, proacl::text from pg_proc where pronamespace='os_clock'::regnamespace
union all select 'type', typname, typacl::text from pg_type where typnamespace='os_clock'::regnamespace and typacl is not null order by 1,2;
\echo == SECURITY DEFINER functions in os_clock
select count(*) secdef from pg_proc where pronamespace='os_clock'::regnamespace and prosecdef;
\echo == default privileges that could apply to objects created by os_owner or postgres in os_clock
select pg_get_userbyid(defaclrole) role, coalesce(defaclnamespace::regnamespace::text,'(global)') ns, defaclobjtype, defaclacl from pg_default_acl where pg_get_userbyid(defaclrole) in ('os_owner','postgres') and (defaclnamespace=0 or defaclnamespace='os_clock'::regnamespace) order by 1,2,3;
\echo == event triggers that might grant on create (Supabase)
select evtname, evtevent, evtfoid::regproc, evtenabled from pg_event_trigger order by 1;

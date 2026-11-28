-- @ old relations an os login may SELECT (schema USAGE too): rel | rls | forced | policies
select format('%I.%I',n.nspname,c.relname), c.relrowsecurity, c.relforcerowsecurity, (select count(*) from pg_policy p where p.polrelid=c.oid) from pg_class c join pg_namespace n on n.oid=c.relnamespace
where n.nspname not in ('os','os_chain','pg_catalog','information_schema','pg_toast') and c.relkind in ('r','p','v','m','f') and has_table_privilege('os_engine', c.oid, 'SELECT') and has_schema_privilege('os_engine', n.oid, 'USAGE');
-- @ os/os_chain tables: rel | rls | forced
select format('%I.%I',n.nspname,c.relname), c.relrowsecurity, c.relforcerowsecurity from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname in ('os','os_chain') and c.relkind in ('r','p');
-- @ bypassrls roles
select string_agg(rolname, ',' order by rolname) from pg_roles where rolbypassrls or rolsuper;
-- @ old tables with RLS on, count; and rows an os login could read under PUBLIC policies if it held SELECT (policies TO public)
select count(*) filter (where c.relrowsecurity), count(*) from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname not in ('os','os_chain','pg_catalog','information_schema','pg_toast') and c.relkind in ('r','p');
select count(*) from pg_policy p where 0 = any(p.polroles);

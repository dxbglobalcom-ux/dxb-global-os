\echo == M4b public tables: per privilege, how many tables each role holds beyond os_reader
select r, p, count(*) from (select r, p, c.oid from (values ('os_broadcaster'),('anon'),('authenticated'),('service_role')) w(r)
 cross join (values ('SELECT'),('INSERT'),('UPDATE'),('DELETE'),('TRUNCATE'),('REFERENCES'),('TRIGGER')) q(p)
 cross join pg_class c join pg_namespace n on n.oid=c.relnamespace
 where n.nspname='public' and c.relkind in ('r','p','v','m','f') and has_table_privilege(r, c.oid, p) and not has_table_privilege('os_reader', c.oid, p)) x group by r,p order by r,p;
\echo == M4b column-level privileges anon holds (pg_attribute.attacl) by schema
select n.nspname, count(*) from pg_attribute a join pg_class c on c.oid=a.attrelid join pg_namespace n on n.oid=c.relnamespace, lateral aclexplode(a.attacl) e where e.grantee='anon'::regrole group by 1;
\echo == M4b routine names (outside public) anon/os_broadcaster execute beyond os_reader
select n.nspname||'.'||p.proname||'('||pg_get_function_identity_arguments(p.oid)||')' f from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname not in ('public','pg_catalog','information_schema') and has_function_privilege('os_broadcaster', p.oid, 'EXECUTE') and not has_function_privilege('os_reader', p.oid, 'EXECUTE') order by 1;
\echo == M4b realtime tables os_broadcaster holds
select c.oid::regclass, has_table_privilege('os_broadcaster',c.oid,'SELECT') s, has_table_privilege('os_broadcaster',c.oid,'INSERT') i, has_table_privilege('os_broadcaster',c.oid,'UPDATE') u, has_table_privilege('os_broadcaster',c.oid,'DELETE') d, c.relrowsecurity from pg_class c where c.relnamespace in ('realtime'::regnamespace,'supabase_functions'::regnamespace) and c.relkind in ('r','p','v') and has_table_privilege('os_broadcaster', c.oid, 'SELECT,INSERT,UPDATE,DELETE') order by 1;
\echo == M4b public routines anon executes beyond os_reader: names
select p.proname from pg_proc p where p.pronamespace='public'::regnamespace and has_function_privilege('anon', p.oid, 'EXECUTE') and not has_function_privilege('os_reader', p.oid, 'EXECUTE') order by 1;

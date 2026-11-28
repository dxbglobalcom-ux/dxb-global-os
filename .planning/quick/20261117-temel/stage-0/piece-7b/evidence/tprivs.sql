-- @ trigger tables: table | trigger fn | tgtype | service_role I/U/D | authenticated I/U/D | rls | rows | policies for authenticated
select t.tgrelid::regclass::text, p.proname, t.tgtype,
  concat(has_table_privilege('service_role', t.tgrelid, 'INSERT')::int, has_table_privilege('service_role', t.tgrelid, 'UPDATE')::int, has_table_privilege('service_role', t.tgrelid, 'DELETE')::int),
  concat(has_table_privilege('authenticated', t.tgrelid, 'INSERT')::int, has_table_privilege('authenticated', t.tgrelid, 'UPDATE')::int, has_table_privilege('authenticated', t.tgrelid, 'DELETE')::int),
  c.relrowsecurity, c.reltuples::int,
  (select string_agg(polname||':'||polcmd::text, ',') from pg_policy where polrelid = t.tgrelid and ('authenticated'::regrole = any(polroles) or 0 = any(polroles)))
  from pg_trigger t join pg_proc p on p.oid=t.tgfoid join pg_class c on c.oid=t.tgrelid
 where not t.tgisinternal and p.pronamespace='public'::regnamespace and p.prosecdef and p.proacl::text like '%anon=X/postgres%'
 order by 1,2;

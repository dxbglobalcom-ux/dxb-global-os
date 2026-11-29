\echo ######## E10 grant postgres to os_owner
begin; grant postgres to os_owner; rollback;
\echo ######## E11 grant authenticator to os_owner, then USAGE?
begin; grant authenticator to os_owner with inherit true; select has_schema_privilege('os_owner','realtime','USAGE') usage_via_authenticator; rollback;
\echo ######## E12 anon membership: what os_owner then inherits — counts of objects anon holds privileges on
select 'tables/views anon any priv in public' what, count(*) from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and c.relkind in ('r','v','m','p') and (has_table_privilege('anon',c.oid,'SELECT') or has_table_privilege('anon',c.oid,'INSERT') or has_table_privilege('anon',c.oid,'UPDATE') or has_table_privilege('anon',c.oid,'DELETE'))
union all select 'tables/views authenticated any priv in public', count(*) from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and c.relkind in ('r','v','m','p') and (has_table_privilege('authenticated',c.oid,'SELECT') or has_table_privilege('authenticated',c.oid,'INSERT') or has_table_privilege('authenticated',c.oid,'UPDATE') or has_table_privilege('authenticated',c.oid,'DELETE'))
union all select 'functions anon EXECUTE by explicit grant (not PUBLIC) in public', count(*) from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.proacl::text like '%anon=X%'
union all select 'functions authenticated EXECUTE by explicit grant in public', count(*) from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.proacl::text like '%authenticated=X%'
union all select 'schemas anon USAGE', count(*) from pg_namespace where has_schema_privilege('anon',oid,'USAGE')
union all select 'schemas authenticated USAGE', count(*) from pg_namespace where has_schema_privilege('authenticated',oid,'USAGE');
select string_agg(nspname, ', ' order by nspname) anon_usage_schemas from pg_namespace where has_schema_privilege('anon',oid,'USAGE');

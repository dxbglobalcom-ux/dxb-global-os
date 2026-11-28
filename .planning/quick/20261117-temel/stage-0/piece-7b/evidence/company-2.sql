-- Piece 7b, after Fable's audit (B4 d, e): the company's database, SELECT only, 2026-11-28 (role dxb_gateway).
select 'engine', current_user, (select count(*) from public.agents);
select 'definer routines in pg_catalog and information_schema', count(*), 'PUBLIC may execute', count(*) filter (where has_function_privilege('public', p.oid, 'execute'))
  from pg_proc p where p.prosecdef and p.pronamespace in ('pg_catalog'::regnamespace, 'information_schema'::regnamespace);
select 'pg_catalog: PUBLIC may execute', p.oid::regprocedure, has_function_privilege('public', p.oid, 'execute')
  from pg_proc p where p.pronamespace = 'pg_catalog'::regnamespace and (p.proname ~ '^pg_(try_)?advisory' or p.proname in ('pg_notify', 'lo_create', 'lo_import', 'pg_cancel_backend', 'pg_terminate_backend')) order by 2;
select 'pg_catalog functions PUBLIC may not execute', count(*) from pg_proc p where p.pronamespace = 'pg_catalog'::regnamespace and not has_function_privilege('public', p.oid, 'execute');
select 'schemas PUBLIC may use', string_agg(nspname, ',' order by nspname) from pg_namespace where has_schema_privilege('public', oid, 'usage');

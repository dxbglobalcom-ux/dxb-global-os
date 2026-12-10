-- @ who
select current_user, session_user, pg_is_in_recovery();
-- @ acl net schema / http_delete / queue / response / seq
select 'schema', nspname, nspowner::regrole::text, nspacl::text from pg_namespace where nspname='net'
union all select 'fn', p.oid::regprocedure::text, proowner::regrole::text, proacl::text from pg_proc p where pronamespace='net'::regnamespace
union all select 'rel', c.oid::regclass::text, relowner::regrole::text, relacl::text from pg_class c where relnamespace='net'::regnamespace and relkind in ('r','S');
-- @ U1a revoke schema usage from public (rolled back)
begin; revoke usage on schema net from public; select has_schema_privilege('os_engine','net','usage') as engine_still_has; rollback;
-- @ U1b revoke execute http_delete from public (rolled back)
begin; revoke execute on function net.http_delete(text,jsonb,jsonb,integer,jsonb) from public; select has_function_privilege('os_engine','net.http_delete(text,jsonb,jsonb,integer,jsonb)','execute') as engine_still_has; rollback;
-- @ U1c revoke all on queue from public (rolled back)
begin; revoke all on table net.http_request_queue from public; select has_table_privilege('os_engine','net.http_request_queue','insert') as engine_still_has; rollback;
-- @ U1d revoke execute on a public definer (owner = installer) from public (rolled back)
begin; revoke execute on function public.fn_setting_numeric(text,numeric) from public; select has_function_privilege('os_engine','public.fn_setting_numeric(text,numeric)','execute') as engine_still_has, has_function_privilege('authenticated','public.fn_setting_numeric(text,numeric)','execute') as authenticated_has, has_function_privilege('service_role','public.fn_setting_numeric(text,numeric)','execute') as service_has; rollback;
-- @ acl of the two callable definers
select p.oid::regprocedure::text, proacl::text from pg_proc p where proname in ('fn_org_actor','fn_setting_numeric','resolve_setting');
-- @ resolve_setting def head
select prosecdef, left(prosrc,400) from pg_proc where proname='resolve_setting';
-- @ pg_net worker / settings
select name, setting from pg_settings where name like 'pg_net.%';

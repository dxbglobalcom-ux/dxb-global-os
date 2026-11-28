-- @ notify_broadcast body
select prosrc, prosecdef, proacl::text from pg_proc where oid='public.notify_broadcast'::regproc;
-- @ hook_violations.id identity
select attidentity from pg_attribute where attrelid='public.hook_violations'::regclass and attname='id';
-- @ hook_policies ids (first 3)
select id from public.hook_policies order by 1 limit 3;

-- @ per login: definer routines outside os/os_chain/pg_catalog/information_schema | may execute (true count) | names of true
select l, count(*), count(*) filter (where has_function_privilege(l, p.oid, 'execute')),
       coalesce(string_agg(p.oid::regprocedure::text, ', ') filter (where has_function_privilege(l, p.oid, 'execute')), '-')
  from unnest(array['os_engine','os_executor','os_intake','os_reader']) l
  cross join pg_proc p join pg_namespace n on n.oid = p.pronamespace
 where p.prosecdef and n.nspname not in ('os','os_chain','pg_catalog','information_schema')
 group by l order by l;
-- @ the same incl. pg_catalog/information_schema definer routines
select l, count(*), count(*) filter (where has_function_privilege(l, p.oid, 'execute')),
       coalesce(string_agg(p.oid::regprocedure::text, ', ') filter (where has_function_privilege(l, p.oid, 'execute')), '-')
  from unnest(array['os_engine','os_executor','os_intake','os_reader']) l
  cross join pg_proc p join pg_namespace n on n.oid = p.pronamespace
 where p.prosecdef and n.nspname in ('pg_catalog','information_schema') group by l order by l;
-- @ definer routines in os/os_chain
select n.nspname, count(*) from pg_proc p join pg_namespace n on n.oid=p.pronamespace where p.prosecdef and n.nspname in ('os','os_chain') group by 1;

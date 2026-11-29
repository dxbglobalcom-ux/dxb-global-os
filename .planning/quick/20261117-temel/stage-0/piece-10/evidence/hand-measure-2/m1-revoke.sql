-- PUBLIC's EXECUTE taken away from the 22, one statement each (generated from pg_proc, each echoed).
select pg_catalog.format('revoke execute on function %s from public', p.oid::pg_catalog.regprocedure)
from pg_catalog.pg_proc p
where p.pronamespace = 'pg_catalog'::regnamespace
  and (p.proname like 'pg\_advisory\_%' or p.proname like 'pg\_try\_advisory\_%' or p.oid = 'pg_catalog.pg_notify(text,text)'::pg_catalog.regprocedure)
order by 1 \gexec

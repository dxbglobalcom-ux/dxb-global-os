-- PUBLIC's EXECUTE given back on the 22.
select pg_catalog.format('grant execute on function %s to public', p.oid::pg_catalog.regprocedure)
from pg_catalog.pg_proc p
where p.pronamespace = 'pg_catalog'::regnamespace
  and (p.proname like 'pg\_advisory\_%' or p.proname like 'pg\_try\_advisory\_%' or p.oid = 'pg_catalog.pg_notify(text,text)'::pg_catalog.regprocedure)
order by 1 \gexec

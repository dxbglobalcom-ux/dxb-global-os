-- @ !view
create temp view m2s as select oid, nspname, pg_get_userbyid(nspowner) own from pg_namespace where nspname not in ('os','os_chain','pg_catalog','information_schema','pg_toast') and nspname !~ '^pg_(temp|toast_temp)_';
-- @ per schema: schema | owner | tables | part | views | matviews | foreign | seqs | fn invoker | fn definer | fn trigger | fn evtrig | fn pseudo-arg | procs | aggs | ext-member fns | types(non-array, non-rowtype) | rel owners | fn owners
select s.nspname, s.own,
 (select count(*) from pg_class c where c.relnamespace=s.oid and relkind='r'),
 (select count(*) from pg_class c where c.relnamespace=s.oid and relkind='p'),
 (select count(*) from pg_class c where c.relnamespace=s.oid and relkind='v'),
 (select count(*) from pg_class c where c.relnamespace=s.oid and relkind='m'),
 (select count(*) from pg_class c where c.relnamespace=s.oid and relkind='f'),
 (select count(*) from pg_class c where c.relnamespace=s.oid and relkind='S'),
 (select count(*) from pg_proc p where p.pronamespace=s.oid and prokind in ('f','p','w') and not prosecdef),
 (select count(*) from pg_proc p where p.pronamespace=s.oid and prosecdef),
 (select count(*) from pg_proc p where p.pronamespace=s.oid and prorettype='trigger'::regtype),
 (select count(*) from pg_proc p where p.pronamespace=s.oid and prorettype='event_trigger'::regtype),
 (select count(*) from pg_proc p where p.pronamespace=s.oid and exists (select 1 from unnest(proargtypes::oid[]) t join pg_type y on y.oid=t where y.typtype='p')),
 (select count(*) from pg_proc p where p.pronamespace=s.oid and prokind='p'),
 (select count(*) from pg_proc p where p.pronamespace=s.oid and prokind='a'),
 (select count(*) from pg_proc p join pg_depend d on d.classid='pg_proc'::regclass and d.objid=p.oid and d.deptype='e' where p.pronamespace=s.oid),
 (select count(*) from pg_type t where t.typnamespace=s.oid and t.typelem=0 and t.typrelid=0 or (t.typnamespace=s.oid and t.typtype in ('d','e') )),
 (select string_agg(distinct pg_get_userbyid(relowner),',') from pg_class c where c.relnamespace=s.oid and relkind in ('r','p','v','m','f','S')),
 (select string_agg(distinct pg_get_userbyid(proowner),',') from pg_proc p where p.pronamespace=s.oid)
from m2s s order by 1;
-- @ totals: relations(r,p,v,m,f) | sequences | functions(all prokind) | of which aggregates | indexes(not counted)
select (select count(*) from pg_class c join m2s s on s.oid=c.relnamespace where relkind in ('r','p','v','m','f')),
       (select count(*) from pg_class c join m2s s on s.oid=c.relnamespace where relkind='S'),
       (select count(*) from pg_proc p join m2s s on s.oid=p.pronamespace),
       (select count(*) from pg_proc p join m2s s on s.oid=p.pronamespace where prokind='a'),
       (select count(*) from pg_class c join m2s s on s.oid=c.relnamespace where relkind in ('i','I'));
-- @ extensions per schema of their members: ext | schema | member fns
select e.extname, n.nspname, count(*) from pg_depend d join pg_extension e on e.oid=d.refobjid join pg_proc p on p.oid=d.objid join pg_namespace n on n.oid=p.pronamespace where d.classid='pg_proc'::regclass and d.refclassid='pg_extension'::regclass and d.deptype='e' group by 1,2 order by 2,1;
-- @ public functions by owner and ext-membership: owner | ext member | definer | count
select pg_get_userbyid(proowner), exists(select 1 from pg_depend d where d.classid='pg_proc'::regclass and d.objid=p.oid and d.deptype='e'), prosecdef, count(*) from pg_proc p where pronamespace='public'::regnamespace group by 1,2,3 order by 1,2,3;
-- @ public relation kinds by owner
select pg_get_userbyid(relowner), relkind, count(*) from pg_class where relnamespace='public'::regnamespace group by 1,2 order by 1,2;
-- @ ledger of the old chain: rows in supabase_migrations.schema_migrations
select count(*) from supabase_migrations.schema_migrations;

-- @ triggers on the 22 closed functions: trigger | table | function | enabled | timing/events bits | body mentions net. | body length
select t.tgname, t.tgrelid::regclass::text, p.proname, t.tgenabled, t.tgtype, p.prosrc ~* '\mnet\.' as mentions_net, length(p.prosrc)
  from pg_trigger t join pg_proc p on p.oid = t.tgfoid join pg_namespace n on n.oid = p.pronamespace
 where not t.tgisinternal and n.nspname = 'public' and p.prosecdef and p.proacl is not null
   and not exists (select from aclexplode(p.proacl) a where a.grantee = 0)
 order by 2, 1;
-- @ closed functions with no trigger bound
select p.proname, p.prorettype::regtype::text from pg_proc p join pg_namespace n on n.oid=p.pronamespace
 where n.nspname='public' and p.prosecdef and p.proacl is not null and not exists (select from aclexplode(p.proacl) a where a.grantee=0)
   and p.proacl::text like '%anon=X/postgres%' and not exists (select from pg_trigger t where t.tgfoid=p.oid) order by 1;

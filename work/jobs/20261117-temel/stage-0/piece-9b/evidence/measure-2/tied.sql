\echo == relations a chain role is tied to (pg_shdepend on the relation, or a policy naming it)
with chain as (select oid from pg_catalog.pg_roles where rolname = 'os_owner' or rolname like 'os\_%'),
tied as (
  select s.objid as rel, 'shdepend-' || s.deptype::text as how from pg_catalog.pg_shdepend s
   where s.refclassid = 'pg_catalog.pg_authid'::regclass and s.refobjid in (select oid from chain)
     and s.classid = 'pg_catalog.pg_class'::regclass
     and s.dbid = (select oid from pg_catalog.pg_database where datname = current_database())
  union
  select y.polrelid, 'policy' from pg_catalog.pg_policy y where y.polroles && array(select oid from chain))
select t.rel::regclass as relation, string_agg(distinct t.how, ',') as how, c.relkind, n.nspname, c.relrowsecurity as rls, c.relforcerowsecurity as force
  from tied t join pg_catalog.pg_class c on c.oid = t.rel join pg_catalog.pg_namespace n on n.oid = c.relnamespace
 group by 1, 3, 4, 5, 6 order by 4, 1;
\echo == every policy of a tied relation outside os and os_chain
with chain as (select oid from pg_catalog.pg_roles where rolname = 'os_owner' or rolname like 'os\_%'),
tied as (
  select s.objid as rel from pg_catalog.pg_shdepend s
   where s.refclassid = 'pg_catalog.pg_authid'::regclass and s.refobjid in (select oid from chain)
     and s.classid = 'pg_catalog.pg_class'::regclass
     and s.dbid = (select oid from pg_catalog.pg_database where datname = current_database())
  union
  select y.polrelid from pg_catalog.pg_policy y where y.polroles && array(select oid from chain))
select y.polrelid::regclass as relation, y.polname, y.polcmd, y.polpermissive as permissive,
       array(select coalesce((select rolname from pg_catalog.pg_roles where oid = p), 'PUBLIC') from unnest(y.polroles) p) as roles,
       y.polroles && array(select oid from chain) as names_chain,
       pg_get_expr(y.polqual, y.polrelid) as using, pg_get_expr(y.polwithcheck, y.polrelid) as "check"
  from pg_catalog.pg_policy y join pg_catalog.pg_class c on c.oid = y.polrelid join pg_catalog.pg_namespace n on n.oid = c.relnamespace
 where y.polrelid in (select rel from tied) and n.nspname not in ('os', 'os_chain') order by 1, 2;

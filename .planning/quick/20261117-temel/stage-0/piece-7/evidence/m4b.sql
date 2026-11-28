-- @ !begin and fixture as os_owner (rolled back)
begin;
set local role os_owner;
create table os.fx_t (id int primary key, v text);
create sequence os.fx_s;
create view os.fx_v as select id from os.fx_t;
create function os.fx_f(int) returns int language sql as 'select $1';
create function os.fx_d(int) returns int language sql security definer as 'select $1';
create type os.fx_e as enum ('a');
create domain os.fx_dom as int;
reset role;
-- @ !roles
create temp table rr(r name) on commit drop;
insert into rr select 'public' union all select rolname from pg_roles where rolname in ('anon','authenticated','service_role','authenticator','postgres') or rolname like 'supabase\_%' or rolname in ('dashboard_user','pgbouncer');
-- @ !setup
create temp view sch as select oid, nspname from pg_namespace where nspname in ('os','os_chain');
create temp view acl_cause as select 1;
create or replace function pg_temp.cause(acl aclitem[], kind "char", owner oid, who name, priv text) returns text language sql as $f$
  select coalesce(string_agg(distinct case when a.grantee=0 then 'PUBLIC' when a.grantee=(select oid from pg_roles where rolname=who) then 'direct' else 'via:'||pg_get_userbyid(a.grantee) end || case when a.grantor=owner then '' else '(grantor '||pg_get_userbyid(a.grantor)||')' end, ','), '') ||
         case when owner=(select oid from pg_roles where rolname=who) then ' owner' else '' end
  from aclexplode(coalesce(acl, acldefault(kind, owner))) a
  where a.privilege_type=priv and (a.grantee=0 or (who<>'public' and pg_has_role(who, a.grantee, 'USAGE')))
$f$;
create temp table cells on commit drop as
-- relations
select r.r role, s.nspname sch, case c.relkind when 'r' then 'table' when 'p' then 'ptable' when 'v' then 'view' when 'm' then 'matview' when 'f' then 'foreign' end kind,
  format('%I.%I', s.nspname, c.relname) obj, p priv, pg_temp.cause(c.relacl, 'r', c.relowner, r.r, p) cause, has_schema_privilege(r.r, s.oid, 'USAGE') susage
from rr r cross join sch s join pg_class c on c.relnamespace=s.oid and c.relkind in ('r','p','v','m','f')
cross join unnest(array['SELECT','INSERT','UPDATE','DELETE','TRUNCATE','REFERENCES','TRIGGER','MAINTAIN']) p
where has_table_privilege(r.r, c.oid, p)
union all
select r.r, s.nspname, 'anycolumn', format('%I.%I', s.nspname, c.relname), p, 'column-acl:'||(select string_agg(attname,',') from pg_attribute where attrelid=c.oid and attacl is not null), has_schema_privilege(r.r, s.oid, 'USAGE')
from rr r cross join sch s join pg_class c on c.relnamespace=s.oid and c.relkind in ('r','p','v','m','f')
cross join unnest(array['SELECT','INSERT','UPDATE','REFERENCES']) p
where has_any_column_privilege(r.r, c.oid, p) and not has_table_privilege(r.r, c.oid, p)
union all
select r.r, s.nspname, 'sequence', format('%I.%I', s.nspname, c.relname), p, pg_temp.cause(c.relacl, 's', c.relowner, r.r, p), has_schema_privilege(r.r, s.oid, 'USAGE')
from rr r cross join sch s join pg_class c on c.relnamespace=s.oid and c.relkind='S'
cross join unnest(array['USAGE','SELECT','UPDATE']) p where has_sequence_privilege(r.r, c.oid, p)
union all
select r.r, s.nspname, case when pr.prosecdef then 'function-definer' else 'function' end, pr.oid::regprocedure::text, 'EXECUTE', pg_temp.cause(pr.proacl, 'f', pr.proowner, r.r, 'EXECUTE'), has_schema_privilege(r.r, s.oid, 'USAGE')
from rr r cross join sch s join pg_proc pr on pr.pronamespace=s.oid where has_function_privilege(r.r, pr.oid, 'EXECUTE')
union all
select r.r, s.nspname, 'schema', quote_ident(s.nspname), p, pg_temp.cause(n.nspacl, 'n', n.nspowner, r.r, p), true
from rr r cross join sch s join pg_namespace n on n.oid=s.oid cross join unnest(array['USAGE','CREATE']) p where has_schema_privilege(r.r, s.oid, p)
union all
select r.r, s.nspname, 'type', t.oid::regtype::text, 'USAGE', pg_temp.cause(t.typacl, 'T', t.typowner, r.r, 'USAGE'), has_schema_privilege(r.r, s.oid, 'USAGE')
from rr r cross join sch s join pg_type t on t.typnamespace=s.oid where has_type_privilege(r.r, t.oid, 'USAGE')
;
-- @ fixture in os: true cells for old roles and PUBLIC: role | kind | obj | priv | cause | schema usage
select role, kind, obj, priv, cause, susage from cells where sch='os' order by 2,3,4,1;
-- @ !rollback
rollback;

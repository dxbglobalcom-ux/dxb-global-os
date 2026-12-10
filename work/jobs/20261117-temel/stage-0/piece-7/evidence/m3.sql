-- @ !roles
create temp table rr(r name); insert into rr values ('os_owner'),('os_engine'),('os_executor'),('os_intake'),('os_reader');
-- @ !setup
create temp view sch as select oid, nspname from pg_namespace where nspname not in ('os','os_chain','pg_catalog','information_schema','pg_toast') and nspname !~ '^pg_(temp|toast_temp)_';
create temp view acl_cause as select 1;
create or replace function pg_temp.cause(acl aclitem[], kind "char", owner oid, who name, priv text) returns text language sql as $f$
  select coalesce(string_agg(distinct case when a.grantee=0 then 'PUBLIC' when a.grantee=(select oid from pg_roles where rolname=who) then 'direct' else 'via:'||pg_get_userbyid(a.grantee) end || case when a.grantor=owner then '' else '(grantor '||pg_get_userbyid(a.grantor)||')' end, ','), '') ||
         case when owner=(select oid from pg_roles where rolname=who) then ' owner' else '' end
  from aclexplode(coalesce(acl, acldefault(kind, owner))) a
  where a.privilege_type=priv and (a.grantee=0 or pg_has_role(who, a.grantee, 'USAGE'))
$f$;
create temp table cells as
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
union all
select r.r, '-', 'language', l.lanname, 'USAGE', pg_temp.cause(l.lanacl, 'l', l.lanowner, r.r, 'USAGE'), true from rr r cross join pg_language l where has_language_privilege(r.r, l.oid, 'USAGE')
union all
select r.r, '-', 'fdw', w.fdwname, 'USAGE', pg_temp.cause(w.fdwacl, 'F', w.fdwowner, r.r, 'USAGE'), true from rr r cross join pg_foreign_data_wrapper w where has_foreign_data_wrapper_privilege(r.r, w.oid, 'USAGE')
union all
select r.r, '-', 'server', v.srvname, 'USAGE', pg_temp.cause(v.srvacl, 'S', v.srvowner, r.r, 'USAGE'), true from rr r cross join pg_foreign_server v where has_server_privilege(r.r, v.oid, 'USAGE')
union all
select r.r, '-', 'database', d.datname, p, pg_temp.cause(d.datacl, 'd', d.datdba, r.r, p), true from rr r cross join pg_database d cross join unnest(array['CONNECT','CREATE','TEMPORARY']) p where has_database_privilege(r.r, d.oid, p)
union all
select r.r, '-', 'parameter', pa.parname, p, pg_temp.cause(pa.paracl, 'p', 10, r.r, p), true from rr r cross join pg_parameter_acl pa cross join unnest(array['SET','ALTER SYSTEM']) p where has_parameter_privilege(r.r, pa.parname, p)
;
-- @ compact counts: schema | kind | priv | true per role (owner,engine,executor,intake,reader) | of which schema USAGE also true (engine)
select sch, kind, priv, string_agg(n::text, '/' order by role), max(u) filter (where role='os_engine') from (select role, sch, kind, priv, count(*) n, count(*) filter (where susage) u from cells group by 1,2,3,4) x group by 1,2,3 order by 1,2,3;
-- @ causes: cause | count
select cause, count(*) from cells group by 1 order by 2 desc;
-- @ total true cells; effective (schema usage) true cells
select count(*), count(*) filter (where susage) from cells;
-- @ definer functions outside os an os login may EXECUTE: fn | owner | owner super | schema usage | roles
select c.obj, pg_get_userbyid(p.proowner), (select rolsuper from pg_roles where oid=p.proowner), bool_and(c.susage), count(distinct c.role)
from cells c join pg_proc p on p.oid::regprocedure::text=c.obj and c.kind='function-definer' group by 1,2,3 order by 1;
-- @ net functions executable: fn | definer | owner
select c.obj, c.kind from cells c where c.sch='net' and c.kind like 'function%' and role='os_engine' order by 1;
-- @ TSV
select x from (select role||E'\t'||sch||E'\t'||kind||E'\t'||obj||E'\t'||priv||E'\t'||cause||E'\t'||susage x, sch, kind, obj, priv, role from cells) y order by sch, kind, obj, priv, role;

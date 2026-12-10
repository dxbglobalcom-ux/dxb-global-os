\echo == baseline: ACL entries anywhere that name os_reader (a role that is a member of nothing), and its memberships
select count(*) as reader_memberships from pg_auth_members where member='os_reader'::regrole;
select 'class' k, count(*) from pg_class c, lateral aclexplode(c.relacl) a where a.grantee='os_reader'::regrole
union all select 'proc', count(*) from pg_proc p, lateral aclexplode(p.proacl) a where a.grantee='os_reader'::regrole
union all select 'namespace', count(*) from pg_namespace n, lateral aclexplode(n.nspacl) a where a.grantee='os_reader'::regrole;
\echo == memberships of anon, authenticated, service_role (what each inherits in turn)
select m.member::regrole member, m.roleid::regrole role, m.inherit_option from pg_auth_members m where m.member in ('anon'::regrole,'authenticated'::regrole,'service_role'::regrole) order by 1,2;
select rolname, rolbypassrls, rolinherit from pg_roles where rolname in ('anon','authenticated','service_role','os_broadcaster');
\echo == schemas present (outside pg_catalog/information_schema/pg_toast/pg_temp)
select nspname, pg_get_userbyid(nspowner) from pg_namespace where nspname not in ('pg_catalog','information_schema') and nspname not like 'pg_toast%' and nspname not like 'pg_temp%' order by 1;
create temp table who(r text, ord int);
insert into who values ('os_broadcaster',1),('anon',2),('authenticated',3),('service_role',4),('os_reader',0);
create temp table objs as
select 'table' kind, n.nspname sch, c.oid, c.relkind::text sub from pg_class c join pg_namespace n on n.oid=c.relnamespace where c.relkind in ('r','p','v','m','f')
union all select 'sequence', n.nspname, c.oid, 'S' from pg_class c join pg_namespace n on n.oid=c.relnamespace where c.relkind='S'
union all select 'routine', n.nspname, p.oid, p.prokind::text from pg_proc p join pg_namespace n on n.oid=p.pronamespace
union all select 'schema', n.nspname, n.oid, '' from pg_namespace n;
delete from objs where sch in ('pg_catalog','information_schema') or sch like 'pg_toast%' or sch like 'pg_temp%';
create temp table held as
select w.r, o.kind, o.sch, o.oid,
  case o.kind
    when 'table' then has_table_privilege(w.r, o.oid, 'SELECT,INSERT,UPDATE,DELETE,TRUNCATE,REFERENCES,TRIGGER')
    when 'sequence' then has_sequence_privilege(w.r, o.oid, 'USAGE,SELECT,UPDATE')
    when 'routine' then has_function_privilege(w.r, o.oid, 'EXECUTE')
    when 'schema' then has_schema_privilege(w.r, o.oid, 'USAGE,CREATE') end as anyp,
  case when o.kind='table' then has_table_privilege(w.r, o.oid, 'SELECT') end s,
  case when o.kind='table' then has_table_privilege(w.r, o.oid, 'INSERT') end i,
  case when o.kind='table' then has_table_privilege(w.r, o.oid, 'UPDATE') end u,
  case when o.kind='table' then has_table_privilege(w.r, o.oid, 'DELETE') end d
from who w cross join objs o;
create temp table extra as
select h.* from held h join held b on b.r='os_reader' and b.oid=h.oid and b.kind=h.kind
where h.r<>'os_reader' and h.anyp and not b.anyp;
\echo == M4 totals: objects on which the role holds some privilege that a role of no membership (os_reader) does not
select r, count(*) filter (where kind='table') tables, count(*) filter (where kind='sequence') sequences, count(*) filter (where kind='routine') routines, count(*) filter (where kind='schema') schemas, count(*) total from extra group by r order by min((select ord from who where who.r=extra.r));
\echo == M4 by schema
select sch, r, count(*) filter (where kind='table') tables, count(*) filter (where kind='sequence') sequences, count(*) filter (where kind='routine') routines, count(*) filter (where kind='schema') schemas from extra group by sch, r order by sch, (select ord from who where who.r=extra.r);
\echo == M4 tables with S/I/U/D, by schema (extra over os_reader per privilege)
select h.r, h.sch,
  count(*) filter (where h.s and not b.s) sel, count(*) filter (where h.i and not b.i) ins,
  count(*) filter (where h.u and not b.u) upd, count(*) filter (where h.d and not b.d) del
from held h join held b on b.r='os_reader' and b.oid=h.oid and b.kind=h.kind where h.kind='table' and h.r<>'os_reader'
group by h.r, h.sch having count(*) filter (where (h.s and not b.s) or (h.i and not b.i) or (h.u and not b.u) or (h.d and not b.d))>0 order by h.sch, h.r;
\echo == M4 check: os_broadcaster as itself (set role) counts tables with SELECT in public, versus the computed one
set role os_broadcaster;
select count(*) as tables_select_public_as_itself from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and c.relkind in ('r','p','v','m','f') and has_table_privilege(c.oid,'SELECT');
reset role;
\echo == M4 RLS: of public tables os_broadcaster can SELECT, how many have row security enabled
select count(*) total, count(*) filter (where c.relrowsecurity) rls_on from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and c.relkind in ('r','p') and has_table_privilege('os_broadcaster', c.oid, 'SELECT');

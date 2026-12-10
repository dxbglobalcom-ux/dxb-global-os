\echo == 2a view: owner, ACL, definition
select c.oid::regclass, pg_get_userbyid(c.relowner) owner, c.relkind, c.relacl, c.reloptions from pg_class c where c.oid='os.realtime_messages'::regclass;
select pg_get_viewdef('os.realtime_messages'::regclass, true);
select r, has_table_privilege(r,'os.realtime_messages','insert') ins, has_table_privilege(r,'os.realtime_messages','select') sel, has_table_privilege(r,'os.realtime_messages','update') upd, has_table_privilege(r,'os.realtime_messages','delete') del, has_table_privilege(r,'os.realtime_messages','truncate') trunc from unnest(array['os_owner','os_engine','os_executor','os_intake','os_reader','anon','authenticated','service_role']) r;
\echo == 2a realtime.messages: owner, rls, ACL exploded
select relname, pg_get_userbyid(relowner) owner, relrowsecurity, relforcerowsecurity, relacl from pg_class where oid='realtime.messages'::regclass;
select a.grantor::regrole grantor, case a.grantee when 0 then 'PUBLIC' else a.grantee::regrole::text end grantee, a.privilege_type, a.is_grantable from pg_class c, aclexplode(c.relacl) a where c.oid='realtime.messages'::regclass and (a.grantee='os_owner'::regrole) ;
\echo == 2a schema os ACL
select nspname, pg_get_userbyid(nspowner), nspacl from pg_namespace where nspname='os';
\echo == 2a schema realtime ACL
select nspname, pg_get_userbyid(nspowner), nspacl from pg_namespace where nspname='realtime';
\echo == 2a policies
select policyname, permissive, roles, cmd, qual, with_check from pg_policies where schemaname='realtime' and tablename='messages' order by policyname;
\echo == 2a function
select oid::regprocedure, pg_get_userbyid(proowner) owner, prosecdef, proconfig, proacl from pg_proc where oid='os.broadcast(text,text,jsonb)'::regprocedure;
select r, has_function_privilege(r,'os.broadcast(text,text,jsonb)','execute') from unnest(array['os_owner','os_engine','os_executor','os_intake','os_reader','anon','authenticated','service_role']) r;
\echo == 2a os_broadcaster / os_broadcast gone?
select (select count(*) from pg_roles where rolname='os_broadcaster') broadcaster_role, (select count(*) from pg_namespace where nspname='os_broadcast') bridge_schema;
\echo == 2a pg_shdepend rows naming os_owner (objects outside schema os by classid)
select d.classid::regclass cls, d.deptype, case when d.classid='pg_class'::regclass then d.objid::regclass::text when d.classid='pg_namespace'::regclass then d.objid::regnamespace::text when d.classid='pg_proc'::regclass then d.objid::regprocedure::text when d.classid='pg_policy'::regclass then (select polname||' on '||polrelid::regclass from pg_policy where oid=d.objid) else d.objid::text end obj, d.objsubid, (select datname from pg_database where oid=d.dbid) db
from pg_shdepend d where d.refclassid='pg_authid'::regclass and d.refobjid='os_owner'::regrole order by 1,2,3;
\echo == 2a ACL entries outside schema os naming os_owner: relations, functions, schemas, types, languages, default acls
select 'rel' k, c.oid::regclass::text, c.relacl::text from pg_class c where c.relnamespace<>'os'::regnamespace and c.relacl::text ~ 'os_owner'
union all select 'proc', p.oid::regprocedure::text, p.proacl::text from pg_proc p where p.pronamespace<>'os'::regnamespace and p.proacl::text ~ 'os_owner'
union all select 'schema', n.nspname, n.nspacl::text from pg_namespace n where n.nspname<>'os' and n.nspacl::text ~ 'os_owner'
union all select 'type', t.oid::regtype::text, t.typacl::text from pg_type t where t.typnamespace<>'os'::regnamespace and t.typacl::text ~ 'os_owner'
union all select 'defacl', defaclrole::regrole::text||'/'||defaclnamespace::text, defaclacl::text from pg_default_acl where defaclacl::text ~ 'os_owner' or defaclrole='os_owner'::regrole
union all select 'db', datname, datacl::text from pg_database where datacl::text ~ 'os_owner'
union all select 'attr', attrelid::regclass||'.'||attname, attacl::text from pg_attribute where attacl::text ~ 'os_owner';

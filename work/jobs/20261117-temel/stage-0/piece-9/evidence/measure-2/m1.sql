\echo == M1 role attributes
select rolname, rolsuper, rolinherit, rolcreaterole, rolcreatedb, rolcanlogin, rolreplication, rolbypassrls, rolconnlimit, rolvaliduntil, rolpassword is not null as has_password, rolconfig from pg_authid where rolname='os_broadcaster';
\echo == M1 every membership row naming os_broadcaster
select m.roleid::regrole as role, m.member::regrole as member, m.admin_option, m.inherit_option, m.set_option, m.grantor::regrole as grantor from pg_auth_members m where m.roleid='os_broadcaster'::regrole or m.member='os_broadcaster'::regrole order by 1,2,6;
\echo == M1 schema os_broadcast
select nspname, pg_get_userbyid(nspowner) owner, nspacl from pg_namespace where nspname='os_broadcast';
select obj_description('os_broadcast'::regnamespace,'pg_namespace');
\echo == M1 function
select oid::regprocedure, pg_get_userbyid(proowner) owner, prosecdef, proconfig, proacl, provolatile, proisstrict from pg_proc where pronamespace='os_broadcast'::regnamespace;
select (aclexplode(proacl)).grantor::regrole grantor, (aclexplode(proacl)).grantee as grantee_oid, case (aclexplode(proacl)).grantee when 0 then 'PUBLIC' else ((aclexplode(proacl)).grantee)::regrole::text end grantee, (aclexplode(proacl)).privilege_type from pg_proc where pronamespace='os_broadcast'::regnamespace;
select r as role, has_function_privilege(r, 'os_broadcast.send(text,text,jsonb)', 'execute') from unnest(array['os_owner','os_broadcaster','os_engine','os_executor','os_intake','os_reader','anon','authenticated','service_role','postgres']) r;
\echo == M1 policies (pg_policies) on realtime.messages
select policyname, permissive, roles, cmd, qual, with_check from pg_policies where schemaname='realtime' and tablename='messages' order by 1;
\echo == M1 everything in schema os_broadcast
select c.relname, c.relkind from pg_class c where c.relnamespace='os_broadcast'::regnamespace;
\echo == owner of realtime.messages and rls
select relname, pg_get_userbyid(relowner), relrowsecurity, relforcerowsecurity, relacl from pg_class where oid='realtime.messages'::regclass;

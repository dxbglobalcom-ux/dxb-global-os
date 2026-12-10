\echo == schemas
select nspname, pg_get_userbyid(nspowner) owner, nspacl from pg_namespace where nspname !~ '^pg_(toast|temp)' order by 1;
\echo == pgboss version if present
select to_regclass('pgboss.version') as pgboss_version_table;
\echo == roles of interest
select rolname, rolsuper, rolcreaterole, rolbypassrls, rolcanlogin, rolinherit from pg_roles where rolname in ('postgres','os_owner','os_engine','os_executor','os_intake','os_reader','anon','authenticated','service_role','supabase_admin') order by 1;
\echo == memberships of os_engine / postgres in os_owner
select pg_get_userbyid(roleid) role, pg_get_userbyid(member) member, set_option, inherit_option, admin_option from pg_auth_members where pg_get_userbyid(roleid) in ('os_owner') or pg_get_userbyid(member) in ('os_engine','os_owner');
\echo == database privileges
select datname, datacl from pg_database where datname='postgres';
select has_database_privilege('os_owner','postgres','CREATE') owner_create_db, has_database_privilege('os_engine','postgres','CREATE') engine_create_db, has_database_privilege('os_engine','postgres','TEMP') engine_temp, has_database_privilege('postgres','postgres','CREATE') postgres_create_db;
\echo == public schema
select has_schema_privilege('os_engine','public','CREATE') engine_create_public, has_schema_privilege('os_engine','public','USAGE') engine_usage_public;
\echo == default acls
select pg_get_userbyid(defaclrole) role, defaclnamespace::regnamespace ns, defaclobjtype, defaclacl from pg_default_acl order by 1,2,3;
\echo == server
select version(); show server_version;

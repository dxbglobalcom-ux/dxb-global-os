-- @ !role
set role authenticated;
-- @ who
select current_user, session_user;
-- @ relation names in os/os_chain (pg_class)
select n.nspname, c.relname, c.relkind from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname in ('os','os_chain') order by 1,2;
-- @ schemas os, os_chain with owner and acl (pg_namespace)
select nspname, pg_get_userbyid(nspowner), nspacl from pg_namespace where nspname in ('os','os_chain');
-- @ column names of os_chain.ledger (pg_attribute)
select attname from pg_attribute where attrelid='os_chain.ledger'::regclass and attnum>0 order by attnum;
-- @ information_schema.tables / columns rows for os, os_chain
select (select count(*) from information_schema.tables where table_schema in ('os','os_chain')), (select count(*) from information_schema.columns where table_schema in ('os','os_chain')), (select count(*) from information_schema.schemata where schema_name in ('os','os_chain'));
-- @ pg_proc.prosrc of a postgres-owned function (proxy; os holds none): length of prosrc of public.fn_org_actor
select length(prosrc) from pg_proc where proname='fn_org_actor';
-- @ pg_get_functiondef (proxy)
select length(pg_get_functiondef('public.fn_org_actor()'::regprocedure));
-- @ comments (pg_description) readable: count of rows
select count(*) from pg_description;
-- @ pg_stats rows for os_chain.ledger
select count(*) from pg_stats where schemaname='os_chain';
-- @ pg_stat_user_tables rows for os_chain
select relname, seq_scan, n_live_tup from pg_stat_user_tables where schemaname='os_chain';
-- @ pg_stat_activity: an os login's session (query shown?)
select usename, application_name, state, left(query, 60) from pg_stat_activity where application_name='m7-holder';
-- @ pg_locks: the holder's advisory lock seen?
select l.locktype, l.objid, l.granted, a.usename from pg_locks l left join pg_stat_activity a on a.pid=l.pid where l.locktype='advisory';
-- @ pg_authid
select count(*) from pg_authid;
-- @ pg_roles (rolpassword masked by view)
select rolname, rolpassword from pg_roles where rolname='os_engine';

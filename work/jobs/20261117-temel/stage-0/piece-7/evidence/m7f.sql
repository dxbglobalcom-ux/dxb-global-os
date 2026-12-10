-- @ databases: name | datallowconn | CONNECT os_engine | TEMP os_engine | CREATE os_engine | datacl
select datname, datallowconn, has_database_privilege(current_user, oid, 'CONNECT'), has_database_privilege(current_user, oid, 'TEMP'), has_database_privilege(current_user, oid, 'CREATE'), datacl from pg_database order by 1;
-- @ temp table (rolled back)
begin; create temp table t7(i int); insert into t7 values (1); select count(*) from t7; rollback;
-- @ create schema
begin; create schema s7; rollback;
-- @ create in public
begin; create table public.t7(i int); rollback;
-- @ create function in public
begin; create function public.f7() returns int language sql as 'select 1'; rollback;
-- @ create database
create database d7;

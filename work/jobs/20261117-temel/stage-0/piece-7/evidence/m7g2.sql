-- @ in one rolled-back transaction: track_functions, then DDL in os as os_owner; which event-trigger functions ran
begin;
set local track_functions = 'all';
set local role os_owner;
create table os.fx_g(i int);
create function os.fx_gf() returns int language sql as 'select 1';
drop table os.fx_g;
reset role;
select schemaname, funcname, calls from pg_stat_xact_user_functions order by 2;
-- @ !rb
rollback;

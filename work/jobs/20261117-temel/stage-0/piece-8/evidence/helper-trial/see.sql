select count(*) as pg_class_rows from pg_catalog.pg_class where relnamespace = (select oid from pg_catalog.pg_namespace where nspname='os') and relname='liveness'
;;
select pg_catalog.string_agg(attname || ':' || pg_catalog.format_type(atttypid, atttypmod), ', ' order by attnum) as pg_attribute_columns from pg_catalog.pg_attribute a join pg_catalog.pg_class c on c.oid=a.attrelid join pg_catalog.pg_namespace n on n.oid=c.relnamespace where n.nspname='os' and c.relname='liveness' and a.attnum>0
;;
select count(*) as info_schema_tables from information_schema.tables where table_schema='os'
;;
select count(*) as info_schema_columns from information_schema.columns where table_schema='os'
;;
select pg_catalog.to_regclass('os.liveness') as to_regclass
;;
select 'os.liveness'::regclass as cast_regclass
;;
select pg_catalog.length(p.prosrc) as prosrc_len, pg_catalog.left(p.prosrc, 40) as prosrc_head from pg_catalog.pg_proc p join pg_catalog.pg_namespace n on n.oid=p.pronamespace where n.nspname='os' and p.proname='liveness_beat'
;;
select pg_catalog.left(pg_catalog.pg_get_functiondef(p.oid), 60) as functiondef_head from pg_catalog.pg_proc p join pg_catalog.pg_namespace n on n.oid=p.pronamespace where n.nspname='os' and p.proname='liveness_beat'
;;
create table os.x_probe (n integer)
;;
create function os.x_probe() returns integer language sql as 'select 1'
;;
create type os.x_probe as (n integer)
;;
create view os.x_probe as select 1
;;
select count(*) from os.liveness

select has_table_privilege('os.liveness','SELECT') s, has_table_privilege('os.liveness','INSERT') i, has_table_privilege('os.liveness','UPDATE') u, has_table_privilege('os.liveness','DELETE') d, has_table_privilege('os.liveness','TRUNCATE') t, has_table_privilege('os.liveness','REFERENCES') r, has_table_privilege('os.liveness','TRIGGER') tr, has_table_privilege('os.liveness','MAINTAIN') m
;;
select has_schema_privilege('os','CREATE') as create_os
;;
lock table os.liveness in access share mode
;;
analyze os.liveness
;;
comment on table os.liveness is 'x'
;;
alter table os.liveness add column x int
;;
create temp table t_ref (p text references os.liveness(part))
;;
select pg_catalog.pg_relation_size('os.liveness') as relsize
;;
select * from pg_catalog.pg_stats where schemaname='os'

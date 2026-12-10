analyze os.liveness
;;
vacuum os.liveness
;;
begin
;;
lock table os.liveness in access share mode
;;
rollback
;;
select pg_catalog.pg_relation_size(c.oid) from pg_catalog.pg_class c where c.relname='liveness'

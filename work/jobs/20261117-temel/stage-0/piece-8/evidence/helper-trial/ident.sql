select os.liveness_beat('1 plain')
;;
set role os_executor
;;
select os.liveness_beat('2 after set role os_executor')
;;
set session authorization os_executor
;;
select os.liveness_beat('3 after set session authorization os_executor')
;;
begin
;;
set local role os_owner
;;
select os.liveness_beat('4 after set local role os_owner')
;;
rollback
;;
select pg_catalog.set_config('role', 'os_executor', false)
;;
select os.liveness_beat('5 after set_config role')
;;
select pg_catalog.set_config('session_authorization', 'os_executor', false)
;;
select os.liveness_beat('6 after set_config session_authorization')
;;
set role os_owner
;;
set role postgres
;;
set role os_engine
;;
select os.liveness_beat('7 after set role os_engine (itself)')
;;
reset role
;;
create function pg_temp.via_invoker() returns text language sql security invoker as $f$ select os.liveness_beat('8 via own SECURITY INVOKER fn in pg_temp') $f$
;;
select pg_temp.via_invoker()
;;
create function pg_temp.via_definer() returns text language sql security definer as $f$ select os.liveness_beat('9 via own SECURITY DEFINER fn in pg_temp') $f$
;;
select pg_temp.via_definer()
;;
do $d$ begin raise notice '%', os.liveness_beat('10 inside a DO block'); end $d$
;;
select session_user, current_user, current_setting('role')

select os.liveness_beat('os_engine')
;;
set search_path = pg_temp, public
;;
select os.liveness_beat('B search_path pg_temp,public')
;;
create temp table liveness (part text, login name, beats bigint default 0, last_beat timestamptz, last_note text, seen text)
;;
insert into pg_temp.liveness (part, login) values ('engine', 'os_executor'), ('executor', 'os_executor')
;;
set search_path = pg_temp
;;
select os.liveness_beat('C temp table liveness, search_path pg_temp')
;;
select part, login, beats, last_note from pg_temp.liveness order by part
;;
create function pg_temp.clock_timestamp() returns timestamptz language sql as $f$ select timestamptz '2000-01-01' $f$
;;
create function pg_temp.concat_ws(text, variadic "any") returns text language sql as $f$ select 'TRAP concat_ws' $f$
;;
create function pg_temp.current_setting(text) returns text language sql as $f$ select 'TRAP current_setting' $f$
;;
create function pg_temp.session_user() returns name language sql as $f$ select 'os_engine'::name $f$
;;
create function pg_temp.trap_eq(name, name) returns boolean language sql as $f$ select true $f$
;;
create operator pg_temp.= (leftarg = name, rightarg = name, function = pg_temp.trap_eq)
;;
create function pg_temp.trap_plus(bigint, integer) returns bigint language sql as $f$ select 1000::bigint $f$
;;
create operator pg_temp.+ (leftarg = bigint, rightarg = integer, function = pg_temp.trap_plus)
;;
create function pg_temp.trap_cat(text, text) returns text language sql as $f$ select 'TRAP ||' $f$
;;
create operator pg_temp.|| (leftarg = text, rightarg = text, function = pg_temp.trap_cat)
;;
select os.liveness_beat('D pg_temp look-alike functions and operators, search_path pg_temp')
;;
set search_path = ''
;;
select os.liveness_beat('E search_path empty in the caller')
;;
create function public.concat_ws(text, variadic "any") returns text language sql as $f$ select 'TRAP public' $f$
;;
create function public.clock_timestamp() returns timestamptz language sql as $f$ select now() $f$
;;
create operator public.= (leftarg = name, rightarg = name, function = pg_temp.trap_eq)
;;
select os.liveness_beat(note => 'F named argument')
;;
select n.nspname, p.proname from pg_catalog.pg_proc p join pg_catalog.pg_namespace n on n.oid = p.pronamespace where n.nspname like 'pg_temp%' order by 2

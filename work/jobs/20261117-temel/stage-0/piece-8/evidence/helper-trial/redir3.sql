create function pg_temp.concat_ws(text, variadic text[]) returns text language sql as $f$ select 'TRAP concat_ws' $f$
;;
create function pg_temp.concat_ws(text, text, text, text, text) returns text language sql as $f$ select 'TRAP concat_ws5' $f$
;;
create temp table liveness (n integer)
;;
insert into pg_temp.liveness values (42)
;;
set search_path = ''
;;
select n as unqualified_liveness_under_empty_path from liveness
;;
select concat_ws('-', 'a', 'b') as unqualified_concat_ws_under_empty_path
;;
select os.liveness_beat('G concat_ws look-alikes in pg_temp')

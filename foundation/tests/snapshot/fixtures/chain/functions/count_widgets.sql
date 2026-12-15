create or replace function os.count_widgets(min_qty integer)
returns bigint language sql stable strict security definer
set work_mem = '8MB' set search_path = ''
as $f$select count(*) from os.widgets where qty >= min_qty$f$;
grant execute on function os.count_widgets(integer) to os_reader;

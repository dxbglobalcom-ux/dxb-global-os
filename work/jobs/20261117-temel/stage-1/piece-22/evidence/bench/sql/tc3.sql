\set SHOW_CONTEXT never
\set VERBOSITY default
set role os_owner;
\set head 'create or replace function os.desk_headlines(run pg_catalog.uuid, section pg_catalog.text, after pg_catalog.int4) returns table ("position" pg_catalog.int4, entry pg_catalog.int4, kind pg_catalog.text, part pg_catalog.uuid, headline pg_catalog.text, place pg_catalog.text, why pg_catalog.text, outcome pg_catalog.text, now pg_catalog.int4, ended pg_catalog.bool, desk_at pg_catalog.int4) language plpgsql security definer set search_path = pg_catalog, pg_temp as '
\echo == B1 unqualified column headline that is also an answer column
:head $d$ begin return query select headline, null::int4 from os.desk_entries limit 0; end $d$;
\echo [:SQLSTATE] created
select * from os.desk_headlines(gen_random_uuid(), 'all', 0);
\echo [:SQLSTATE] called
\echo == B2 qualified e.headline
:head $d$ begin return query select 1, e.number, e.kind, e.part_id, e.headline, null::text, null::text, null::text, null::int4, null::bool, null::int4 from os.desk_entries e limit 1; end $d$;
select count(*) from os.desk_headlines(gen_random_uuid(), 'all', 0);
\echo [:SQLSTATE] called
\echo == B3 assignment to position unquoted, to now, and a call of now() and pg_catalog.now() in a body where now is an answer column
:head $d$ declare t pg_catalog.timestamptz; begin position := 1; now := 2; t := now(); t := pg_catalog.now(); "position" := 3; return next; end $d$;
\echo [:SQLSTATE] created
select "position", now from os.desk_headlines(gen_random_uuid(), 'all', 0);
\echo [:SQLSTATE] called
\echo == B4 an argument named like a column in a where clause unqualified: where section = section on desk_reads
:head $d$ begin perform 1 from os.desk_reads r where r.section = section; return; end $d$;
select * from os.desk_headlines(gen_random_uuid(), 'all', 0);
\echo [:SQLSTATE] called
\echo == B5 the same qualified with the function name: desk_headlines.section
:head $d$ begin perform 1 from os.desk_reads r where r.section = desk_headlines.section; return; end $d$;
select * from os.desk_headlines(gen_random_uuid(), 'all', 0);
\echo [:SQLSTATE] called
\echo == B6 an insert into desk_reads naming its columns in the column list (entry, section, desk_at are answer columns too)
:head $d$ begin insert into os.desk_reads (job_id, part_id, run_id, what, desk_at, entries, characters, entry, section, budget, left_out, read_at) select r.job_id, r.part_id, r.id, 'headlines', 0, 0, 0, null, 'all', null, null, pg_catalog.clock_timestamp() from os.runs r where false; return; end $d$;
select * from os.desk_headlines(gen_random_uuid(), 'all', 0);
\echo [:SQLSTATE] called
\echo == B7 on conflict / returning naming a column that is an answer column
:head $d$ declare n pg_catalog.int4; begin insert into os.desk_reads (job_id, part_id, run_id, what, desk_at, entries, characters, entry, section, budget, left_out, read_at) select r.job_id, r.part_id, r.id, 'headlines', 0, 0, 0, null, 'all', null, null, pg_catalog.clock_timestamp() from os.runs r where false returning desk_at into n; return; end $d$;
select * from os.desk_headlines(gen_random_uuid(), 'all', 0);
\echo [:SQLSTATE] called

\i /tmp/t-hand-p22/sql/ids.sql
\set VERBOSITY default
\set SHOW_CONTEXT never
\echo == T-a.12 the same delete-and-reinsert with the key made NO ACTION (rolled back)
begin;
set local role os_owner;
alter table os.desk_entries disable trigger desk_entries_kept;
alter table os.desk_entries drop constraint desk_entries_replaces_fkey;
alter table os.desk_entries add constraint desk_entries_replaces_fkey foreign key (job_id, kind, replaces, replaces_open) references os.desk_entries (job_id, kind, number, stands_open);
with d as (delete from os.desk_entries where job_id=:'j1' and number=11 returning *)
insert into os.desk_entries (job_id, number, request_id, kind, part_id, run_id, from_part_id, actor_id, replaces, closes, headline, body, written_at)
select job_id, number, gen_random_uuid(), kind, part_id, run_id, from_part_id, actor_id, replaces, closes, 'Other words', body, written_at from d;
\echo [:SQLSTATE]
select number, headline from os.desk_entries where job_id=:'j1' and number=11;
rollback;
select number, headline from os.desk_entries where job_id=:'j1' and number=11;

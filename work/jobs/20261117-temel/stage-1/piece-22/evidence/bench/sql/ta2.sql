\i /tmp/t-hand-p22/sql/ids.sql
\set VERBOSITY default
\set SHOW_CONTEXT never
\set ins 'insert into os.desk_entries (job_id, number, request_id, kind, part_id, run_id, from_part_id, actor_id, replaces, closes, headline, body, written_at) values '
\echo == T-a.9 without desk_entries_older_check (in a transaction rolled back): what else holds itself, a loop, a younger one
begin;
set local role os_owner;
alter table os.desk_entries drop constraint desk_entries_older_check;
savepoint s;
:ins (:'j1',30,gen_random_uuid(),'decision',null,:'r1',:'p1',:'act',30,false,'Self',null,now());
\echo [:SQLSTATE] self
rollback to s;
:ins (:'j1',31,gen_random_uuid(),'decision',null,:'r1',:'p1',:'act',32,false,'Loop a',null,now()), (:'j1',32,gen_random_uuid(),'decision',null,:'r1',:'p1',:'act',31,false,'Loop b',null,now());
\echo [:SQLSTATE] loop-of-two
rollback to s;
:ins (:'j1',40,gen_random_uuid(),'decision',null,:'r1',:'p1',:'act',null,false,'Forty',null,now());
:ins (:'j1',39,gen_random_uuid(),'decision',null,:'r1',:'p1',:'act',40,false,'Younger over forty',null,now());
\echo [:SQLSTATE] younger
rollback;
\echo == T-a.10 ON DELETE RESTRICT: keeper switched off in a rolled-back transaction, delete #10 (replaced by #11)
begin;
set local role os_owner;
alter table os.desk_entries disable trigger desk_entries_kept;
delete from os.desk_entries where job_id=:'j1' and number=10;
\echo [:SQLSTATE]
rollback;
\echo == T-a.11 RESTRICT vs NO ACTION in one statement: delete #19 (replaces nothing referencing it? #19 is the line end) and re-insert under its key, in one statement
begin;
set local role os_owner;
alter table os.desk_entries disable trigger desk_entries_kept;
with d as (delete from os.desk_entries where job_id=:'j1' and number=11 returning *)
insert into os.desk_entries (job_id, number, request_id, kind, part_id, run_id, from_part_id, actor_id, replaces, closes, headline, body, written_at)
select job_id, number, gen_random_uuid(), kind, part_id, run_id, from_part_id, actor_id, replaces, closes, 'Other words', body, written_at from d;
\echo [:SQLSTATE]
rollback;

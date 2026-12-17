-- The caller holds the job through the event and the new entry.
-- Only this entry can replace an answer already on the desk.
create or replace function os.fn_answers_write(job pg_catalog.uuid, actor pg_catalog.uuid) returns pg_catalog.void
  language plpgsql security definer set search_path = pg_catalog, pg_temp
as $door$
declare
  previous pg_catalog.int4;
  line pg_catalog.record;
begin
  select pg_catalog.max(e.number) into previous from os.desk_entries e
   where e.job_id = fn_answers_write.job and e.kind = 'answer';
  select * into strict line from os.fn_answers(fn_answers_write.job);
  perform os.fn_desk_write(fn_answers_write.job, null, null, fn_answers_write.actor, pg_catalog.gen_random_uuid(),
    'answer', null, line.headline, line.body, previous, false, null, null, null);
end
$door$;
revoke all on function os.fn_answers_write(pg_catalog.uuid, pg_catalog.uuid) from public;
comment on function os.fn_answers_write(pg_catalog.uuid, pg_catalog.uuid) is 'door of doors: put the latest answers together in one entry on the desk';

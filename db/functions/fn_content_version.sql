-- The worker door has held the job and run, in that order. Recheck
-- authority after the last resource wait, before binding any bytes.
create or replace function os.fn_content_version(run pg_catalog.uuid, artifact pg_catalog.int4, door pg_catalog.text)
  returns pg_catalog.text language plpgsql security definer set search_path = pg_catalog, pg_temp
as $door$
declare
  parent pg_catalog.uuid;
  current_reader pg_catalog.record;
  version pg_catalog.record;
begin
  select r.job_id into strict parent from os.runs r where r.id = fn_content_version.run;
  perform os.fn_action_lock(parent, null, 'delivery', false);
  begin
    select a.* into strict current_reader from os.fn_run_may_act(fn_content_version.run) a;
  exception when sqlstate 'OS001' or invalid_parameter_value or insufficient_privilege then
    raise exception using errcode = sqlstate,
      message = pg_catalog.replace(sqlerrm, 'os.fn_run_may_act:', 'os.' || door || ':');
  end;
  if not exists (
    select from os.parts p join os.jobs j on j.id = p.job_id
      join os.runs r on r.part_id = p.id and r.id = fn_content_version.run
      join os.agents a on a.id = r.agent_id and a.seat_role_id = p.seat_role_id
     where p.id = current_reader.part and j.id = parent and j.owner_id <> current_reader.actor
       and p.rule = 'delivery.screen' and p.kind = 'check' and p.origin = 'class'
       and p.mandatory and p.lane = 'seat' and p.status = 'working'
       and (p.agent_id is null or p.agent_id = r.agent_id)
  ) then
    raise exception 'os.%: screen.other_part: an independent delivery reader is required', door using errcode = 'OS001';
  end if;
  if exists (
    select from os.delivery_reads b where b.run_id = fn_content_version.run and
      (b.artifact <> fn_content_version.artifact or b.reader_id <> current_reader.actor)
  ) then
    raise exception 'os.%: screen.other_version: this run is bound to another reading', door using errcode = 'OS001';
  end if;
  select v.name, v.part, v.hash, v.in_force into version from os.fn_artifacts(parent) v
   where v.number = fn_content_version.artifact;
  if not found or not exists (
    select from os.part_dependencies d join os.parts p on p.id = d.needs_id
     where d.job_id = parent and d.part_id = current_reader.part and d.needs_id = version.part and p.kind = 'work'
  ) then
    raise exception 'os.%: screen.other_version: read a version from a direct producer', door using errcode = 'OS001';
  end if;
  if not version.in_force then
    raise exception 'os.%: artifact.not_in_force: read the version in force', door using errcode = 'OS001';
  end if;
  if exists (
    select from os.artifacts v where v.job_id = parent and v.name = version.name and v.made_by = current_reader.actor
  ) then
    raise exception 'os.%: screen.own_work: another worker must read this work', door using errcode = 'OS001';
  end if;
  return version.hash;
end
$door$;
revoke all on function os.fn_content_version(pg_catalog.uuid, pg_catalog.int4, pg_catalog.text) from public;
comment on function os.fn_content_version(pg_catalog.uuid, pg_catalog.int4, pg_catalog.text) is 'door of doors: require a current independent reader and its direct producer for one exact version';

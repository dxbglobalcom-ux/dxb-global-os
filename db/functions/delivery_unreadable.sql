-- A technical stop has no content verdict. It supersedes any older
-- successful reading of the version, even when no copy could be read.
create or replace function os.delivery_unreadable(run pg_catalog.uuid, artifact pg_catalog.int4, reason pg_catalog.text)
  returns pg_catalog.text language plpgsql security definer set search_path = pg_catalog, pg_temp
as $door$
declare
  parent pg_catalog.uuid;
  child pg_catalog.uuid;
  acting pg_catalog.uuid;
  manifest pg_catalog.text;
  previous pg_catalog.record;
begin
  if delivery_unreadable.run is null or delivery_unreadable.artifact is null or delivery_unreadable.artifact < 1 or
     delivery_unreadable.reason is null or
     delivery_unreadable.reason not in ('missing', 'damaged', 'oversize', 'secret', 'unreadable', 'stale_ruling') then
    raise exception 'os.delivery_unreadable: give a run, version and technical reason' using errcode = '22023';
  end if;
  begin
    parent := os.fn_action_worker(delivery_unreadable.run);
  exception when sqlstate 'OS001' or invalid_parameter_value or insufficient_privilege then
    raise exception using errcode = sqlstate,
      message = pg_catalog.replace(sqlerrm, 'os.fn_action_worker:', 'os.delivery_unreadable:');
  end;

  select f.reason, f.artifact into previous from os.delivery_faults f where f.run_id = delivery_unreadable.run;
  if found and previous.reason = delivery_unreadable.reason and previous.artifact = delivery_unreadable.artifact then
    return 'unreadable';
  end if;
  if found or exists (select from os.screenings s where s.run_id = delivery_unreadable.run) then
    raise exception 'os.delivery_unreadable: screen.reported: this run already reported' using errcode = 'OS001';
  end if;
  begin
    select a.part, a.actor into strict child, acting from os.fn_run_may_act(delivery_unreadable.run) a;
  exception when sqlstate 'OS001' or invalid_parameter_value or insufficient_privilege then
    raise exception using errcode = sqlstate,
      message = pg_catalog.replace(sqlerrm, 'os.fn_run_may_act:', 'os.delivery_unreadable:');
  end;
  manifest := os.fn_content_version(delivery_unreadable.run, delivery_unreadable.artifact, 'delivery_unreadable');
  insert into os.delivery_faults (job_id, part_id, run_id, artifact, manifest_hash, reason, actor_id, reported_at, ordinal)
  values (parent, child, delivery_unreadable.run, delivery_unreadable.artifact, manifest,
          delivery_unreadable.reason, acting, pg_catalog.clock_timestamp(), os.fn_content_ordinal(parent));
  perform os.fn_event('delivery.unreadable', acting, null, null, null, child, delivery_unreadable.run,
    pg_catalog.jsonb_build_object('artifact', delivery_unreadable.artifact, 'reason', delivery_unreadable.reason), true);
  notify os_wake;
  return 'unreadable';
end
$door$;
revoke all on function os.delivery_unreadable(pg_catalog.uuid, pg_catalog.int4, pg_catalog.text) from public;
grant execute on function os.delivery_unreadable(pg_catalog.uuid, pg_catalog.int4, pg_catalog.text) to os_engine;
comment on function os.delivery_unreadable(pg_catalog.uuid, pg_catalog.int4, pg_catalog.text) is 'door: record a technical failure to verify a delivery and alert the owner';

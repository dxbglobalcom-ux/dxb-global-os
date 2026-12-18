create or replace function os.fn_action_queue(request pg_catalog.uuid, actor pg_catalog.uuid) returns pg_catalog.void
  language plpgsql security definer set search_path = pg_catalog, pg_temp
as $door$
declare
  a os.action_requests%rowtype;
begin
  select x.* into strict a from os.action_requests x where x.id = $1;
  if os.fn_action_eligibility(a.id, 'enqueue') is distinct from 'eligible' then
    raise exception 'os.fn_action_queue: action.ineligible: authorization does not stand' using errcode = 'OS001';
  end if;
  insert into os.outbox (request_id, action_hash, class, handler, release_id, approved, queued_at)
    values (a.id, a.action_hash, a.class, a.handler, case when a.class = 'gated' then a.id end,
            case when a.class = 'gated' then true end, pg_catalog.clock_timestamp());
  perform os.fn_event('outbox.queued', actor, null, null, null, a.part_id,
    case when a.class = 'autonomous' then a.run_id end, pg_catalog.jsonb_build_object('request', a.id), false);
end
$door$;
revoke all on function os.fn_action_queue(pg_catalog.uuid, pg_catalog.uuid) from public;
comment on function os.fn_action_queue(pg_catalog.uuid, pg_catalog.uuid) is 'door of doors: enqueue an authorized request with its stable key and event';

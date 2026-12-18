create or replace function os.fn_action_recheck(request pg_catalog.uuid, actor pg_catalog.uuid, skip_busy pg_catalog.bool) returns pg_catalog.text
  language plpgsql security definer set search_path = pg_catalog, pg_temp
as $door$
declare
  proposal os.action_requests%rowtype;
  loss pg_catalog.text;
begin
  -- Called with the job already locked. When the job has ended,
  -- no route or equipment can change that verdict.
  select a.* into strict proposal from os.action_requests a where a.id = $1;
  if exists (select 1 from os.jobs j where j.id = proposal.job_id and j.status in ('cancelled', 'failed', 'closed', 'delivered')) then
    loss := 'job';
  else
    if not os.fn_action_lock(proposal.job_id, proposal.id, proposal.effect, $3) then return 'busy'; end if;
    loss := os.fn_action_check(proposal, case when os.fn_action_status(proposal.id) = 'pending'
                                                then 'question' else 'dispatch' end);
  end if;
  if loss not in ('version', 'check', 'choice', 'screen', 'desk', 'authority', 'job')
     or os.fn_action_status(proposal.id) not in ('pending', 'queued', 'deferred') then return 'unchanged'; end if;
  insert into os.action_voids (request_id, reason, actor_id, voided_at)
    values ($1, loss, $2, pg_catalog.clock_timestamp());
  perform os.fn_event('action.voided', $2, null, null, null, proposal.part_id, null,
    pg_catalog.jsonb_build_object('request', $1, 'reason', loss), false);
  notify os_wake;
  return 'void';
end
$door$;
revoke all on function os.fn_action_recheck(pg_catalog.uuid, pg_catalog.uuid, pg_catalog.bool) from public;
comment on function os.fn_action_recheck(pg_catalog.uuid, pg_catalog.uuid, pg_catalog.bool) is 'door of doors: record a definitive invalidation once while preserving uncertain or confirmed dispatches';

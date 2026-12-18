create or replace function os.fn_action_eligibility(request pg_catalog.uuid, stage pg_catalog.text) returns pg_catalog.text
  language plpgsql security definer set search_path = pg_catalog, pg_temp
as $door$
declare
  proposal os.action_requests%rowtype;
begin
  if $1 is null or $2 is null or $2 not in ('question', 'enqueue', 'dispatch') then
    raise exception 'os.fn_action_eligibility: name one request and stage' using errcode = '22023';
  end if;
  if pg_catalog.current_setting('transaction_isolation') <> 'read committed' then
    raise exception 'os.fn_action_eligibility: law.read_committed: use a read committed transaction' using errcode = 'OS001';
  end if;
  select a.* into strict proposal from os.action_requests a where a.id = $1;
  perform j.id from os.jobs j where j.id = proposal.job_id for no key update;
  perform os.fn_action_lock(proposal.job_id, proposal.id, proposal.effect, false);
  return os.fn_action_check(proposal, $2);
end
$door$;
revoke all on function os.fn_action_eligibility(pg_catalog.uuid, pg_catalog.text) from public;
comment on function os.fn_action_eligibility(pg_catalog.uuid, pg_catalog.text) is 'door of doors: hold the job and route before the authoritative eligibility check';

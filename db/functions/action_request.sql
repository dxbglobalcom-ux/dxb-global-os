create or replace function os.action_request(run pg_catalog.uuid, label pg_catalog.text, artifact pg_catalog.int4, previous pg_catalog.uuid, slice_key pg_catalog.uuid) returns pg_catalog.uuid
  language plpgsql security definer set search_path = pg_catalog, pg_temp
  set plan_cache_mode = force_custom_plan
as $door$
declare
  proposal os.action_requests%rowtype;
  prior os.action_requests%rowtype;
  gate os.parts%rowtype;
  route pg_catalog.record;
  proof pg_catalog.record;
  finished pg_catalog.record;
  disposition pg_catalog.text;
begin
  if $1 is null or $2 is null or pg_catalog.char_length($2) not between 1 and 64 or
     $2 collate pg_catalog."C" !~ '^[a-z][a-z0-9]*(_[a-z0-9]+)*([.][a-z][a-z0-9]*(_[a-z0-9]+)*)*$'
     or $3 < 1 or ($3 is null and $2 <> 'probe') or $5 is null then
    raise exception 'os.action_request: give a run, valid label, exact version or empty probe and slice' using errcode = '22023';
  end if;
  proposal.effect := case when $3 is not null then 'delivery' else 'probe' end;
  proposal.run_id := $1;
  proposal.artifact := $3;
  proposal.previous := $4;
  begin
    proposal.job_id := os.fn_action_worker($1);
    -- A lost reply belongs to the original service even after the
    -- authorized pause ended this run. No other run gets this exception.
    select x.* into prior from os.action_requests x where x.run_id = $1;
    if found then
      if prior.artifact is not distinct from $3 and prior.previous is not distinct from $4 and exists (
        select 1 from os.desk_reads s where s.id = prior.slice_id and s.slice_key = $5
      ) then return prior.id; end if;
      raise exception 'os.action_request: action.already_asked: this run already submitted another proposal'
        using errcode = 'OS001';
    end if;
    select m.part, m.actor into strict proposal.part_id, proposal.requested_by from os.fn_run_may_act($1) m;
  exception when sqlstate 'OS001' or invalid_parameter_value or insufficient_privilege then
    raise exception using errcode = sqlstate,
      message = pg_catalog.regexp_replace(sqlerrm, '^os[.](fn_run_may_act|fn_action_worker):', 'os.action_request:');
  end;

  select p.* into strict gate from os.parts p where p.id = proposal.part_id;
  proposal.company_id := gate.company_id;
  if proposal.effect = 'delivery' then
    proposal.line := proposal.job_id;
    if not (gate.origin = 'class' and gate.rule in ('client.approval', 'delivery.final') and gate.mandatory
            and gate.kind = 'work' and gate.lane = 'seat') or not exists (
      select 1 from os.jobs j join os.delivery_accounts a on a.company_id = j.company_id and a.client_id = j.client_id
        join os.principals p on p.id = a.owner_id and p.agent_id = gate.agent_id
       where j.id = proposal.job_id and j.owner_id = proposal.requested_by and a.owner_id = j.owner_id
         and a.seat_role_id = gate.seat_role_id
    ) then
      raise exception 'os.action_request: action.not_owner: only the assigned owner gate may ask' using errcode = 'OS001';
    end if;
    proposal.purpose := case when gate.rule = 'client.approval' then 'sample' else 'final' end;
  else
    proposal.line := proposal.part_id;
    if gate.origin <> 'class' or gate.rule is distinct from 'test.probe' or gate.lane <> 'machine'
       or gate.agent_id is not null or exists (select 1 from os.runs r where r.id = $1 and r.agent_id is not null) then
      raise exception 'os.action_request: action.not_probe: only the machine probe may ask' using errcode = 'OS001';
    end if;
  end if;

  -- Each occupied link is idempotent for the same part and exact
  -- version. Further review requires the explicit current head.
  select a.* into prior from os.action_requests a
   where a.effect = proposal.effect and a.line = proposal.line
     and (a.previous = $4 or (a.previous is null and $4 is null));
  if found then
    if prior.part_id = proposal.part_id and prior.artifact is not distinct from $3 and exists (
      select 1 from os.desk_reads s where s.run_id = $1 and s.slice_key = $5 and s.what = 'slice' and s.entries > 0
    ) then return prior.id; end if;
    raise exception 'os.action_request: action.conflict: the predecessor already has a successor' using errcode = 'OS001';
  end if;
  if $4 is not null then
    select a.* into prior from os.action_requests a
     where a.id = $4 and a.line = proposal.line and a.effect = proposal.effect;
    if not found or proposal.effect = 'probe' then
      raise exception 'os.action_request: action.conflict: name the current predecessor' using errcode = 'OS001';
    end if;
    disposition := os.fn_action_status(prior.id);
    if disposition not in ('void', 'rejected', 'not_sent', 'sent') then
      raise exception 'os.action_request: action.conflict: the preceding action is unresolved' using errcode = 'OS001';
    end if;
  end if;
  perform os.fn_action_lock(proposal.job_id, $4, proposal.effect, false);
  begin
    perform 1 from os.fn_run_may_act($1);
  exception when sqlstate 'OS001' or invalid_parameter_value or insufficient_privilege then
    raise exception using errcode = sqlstate, message = pg_catalog.replace(sqlerrm, 'os.fn_run_may_act:', 'os.action_request:');
  end;
  if gate.status <> 'working' or not exists (
    select 1 from os.jobs j where j.id = proposal.job_id and j.status = 'working'
  ) or exists (
    select 1 from os.part_dependencies d join os.parts p on p.id = d.needs_id
     where d.part_id = gate.id and p.status <> 'done'
  ) then
    raise exception 'os.action_request: action.busy: the job or its prerequisites are not ready' using errcode = 'OS001';
  end if;
  proposal.id := pg_catalog.gen_random_uuid();
  proposal.class := os.fn_action_rule(proposal.effect);
  proposal.rule_revision := 1;
  if proposal.class is null then
    raise exception 'os.action_request: action.no_rule: the required policy is missing' using errcode = 'OS001';
  end if;
  select h.slug into proposal.handler from os.action_handlers h where h.slug = 'test';
  if not found then
    raise exception 'os.action_request: action.no_handler: the test receiver is absent' using errcode = 'OS001';
  end if;
  select s.id into proposal.slice_id from os.desk_reads s
   where s.run_id = $1 and s.slice_key = $5 and s.what = 'slice' and s.entries > 0 and s.event_at is not null
     and s.id = (select pg_catalog.max(r.id) from os.desk_reads r where r.run_id = $1 and r.what = 'slice');
  if not found then
    raise exception 'os.action_request: action.desk_moved: review the latest slice' using errcode = 'OS001';
  end if;
  select coalesce(pg_catalog.max(e.id), 0) into proposal.event_at from os.events e where e.job_id = proposal.job_id;
  proposal.requested_at := pg_catalog.clock_timestamp();

  if proposal.effect = 'delivery' then
    if os.fn_reply_pending(proposal.job_id) then
      raise exception 'os.action_request: action.reply_held: a client message needs review' using errcode = 'OS001';
    end if;
    if exists (select 1 from os.runs r where r.job_id = proposal.job_id and r.ended_at is null and r.id <> $1)
      or exists (select 1 from os.artifacts v where v.run_id = $1) then
      raise exception 'os.action_request: action.busy: finish other work before asking to send' using errcode = 'OS001';
    end if;
    select * into route from os.fn_action_route(proposal.job_id, proposal.requested_at);
    if not found or route.issue = 'no_route' then
      raise exception 'os.action_request: action.no_route: no usable recipient or sending account' using errcode = 'OS001';
    end if;
    if route.issue is not null then
      raise exception 'os.action_request: action.authority: the original authority must still stand' using errcode = 'OS001';
    end if;
    proposal.client_id := route.client_id;
    proposal.deal_id := route.deal_id;
    proposal.contact_id := route.contact_id;
    proposal.party_id := route.party_id;
    proposal.channel_id := route.channel_id;
    proposal.use_id := route.use_id;
    proposal.authority_id := route.authority_id;
    proposal.endpoint_hash := route.endpoint_hash;
    proposal.destination_hash := route.destination_hash;
    if exists (
      select 1 from os.action_requests a join os.delivery_receipts r on r.request_id = a.id
       where a.job_id = proposal.job_id and a.artifact = $3
         and (a.contact_id = route.contact_id or a.destination_hash = route.destination_hash)
    ) then
      raise exception 'os.action_request: action.sent: this version already reached the client' using errcode = 'OS001';
    end if;
    if exists (
      select 1 from os.action_requests a join os.releases r on r.request_id = a.id
       where a.job_id = proposal.job_id and a.artifact = $3 and not r.approved
    ) then
      raise exception 'os.action_request: action.rejected: prepare a revised version' using errcode = 'OS001';
    end if;
    if disposition = 'sent' and (prior.purpose <> 'sample' or not exists (
      select 1 from os.asks k join os.approvals a on a.ask_id = k.id where k.sending = prior.id and
        (proposal.purpose = 'final' and a.approved or proposal.purpose = 'sample' and
          (not a.approved or exists (select 1 from os.fn_open_corrections(proposal.job_id))))
    )) then
      raise exception 'os.action_request: action.conflict: the sent sample still needs its answer or handoff'
        using errcode = 'OS001';
    end if;
    select * into strict proof from os.fn_action_evidence(proposal);
    if proof.issue is not null then
      raise exception 'os.action_request: action.%: review the delivery evidence again', proof.issue using errcode = 'OS001';
    end if;
    proposal.manifest_hash := proof.manifest_hash;
    proposal.screening_id := proof.screening_id;
    proposal.ruling_at := proof.ruling_at;
    proposal.evidence_hash := proof.evidence_hash;
    proposal.evidence_format := 1;
  else
    proposal.outbox_id := proposal.id;
  end if;

  proposal.action_hash := os.fn_action_hash(proposal);
  insert into os.action_requests (
    id, job_id, company_id, part_id, run_id, requested_by, requested_at, effect, rule_revision, class, handler,
    line, previous, slice_id, event_at, action_hash, outbox_id, purpose, client_id, deal_id, contact_id, party_id,
    authority_id, channel_id, use_id, artifact, screening_id, ruling_at, evidence_format, manifest_hash,
    endpoint_hash, destination_hash, evidence_hash
  ) values (
    proposal.id, proposal.job_id, proposal.company_id, proposal.part_id, proposal.run_id, proposal.requested_by,
    proposal.requested_at, proposal.effect, proposal.rule_revision, proposal.class, proposal.handler,
    proposal.line, proposal.previous, proposal.slice_id, proposal.event_at, proposal.action_hash, proposal.outbox_id,
    proposal.purpose, proposal.client_id, proposal.deal_id, proposal.contact_id, proposal.party_id,
    proposal.authority_id, proposal.channel_id, proposal.use_id, proposal.artifact, proposal.screening_id,
    proposal.ruling_at, proposal.evidence_format, proposal.manifest_hash, proposal.endpoint_hash,
    proposal.destination_hash, proposal.evidence_hash
  );
  perform os.fn_event('action.requested', proposal.requested_by, null, null, null, gate.id, $1,
    pg_catalog.jsonb_build_object('request', proposal.id), proposal.class = 'gated');
  if proposal.class = 'autonomous' then
    perform os.fn_action_queue(proposal.id, proposal.requested_by);
  else
    select * into strict finished from os.fn_run_over($1,
      case when proposal.purpose = 'sample' then 'paused' else 'done' end, proposal.id);
    if (proposal.purpose = 'sample' and (finished.ended_as <> 'paused' or finished.became <> 'waiting'))
       or (proposal.purpose = 'final' and (finished.ended_as <> 'done' or finished.became <> 'done')) then
      raise exception 'os.action_request: action.busy: the requesting run could not finish' using errcode = 'OS001';
    end if;
    perform os.job_transition(proposal.job_id, 'waiting', proposal.requested_by, 'release', $1);
    if os.fn_action_eligibility(proposal.id, 'question') is distinct from 'eligible' then
      raise exception 'os.action_request: action.desk_moved: the submitted evidence no longer stands' using errcode = 'OS001';
    end if;
  end if;
  notify os_wake;
  return proposal.id;
end
$door$;
revoke all on function os.action_request(pg_catalog.uuid, pg_catalog.text, pg_catalog.int4, pg_catalog.uuid, pg_catalog.uuid) from public;
grant execute on function os.action_request(pg_catalog.uuid, pg_catalog.text, pg_catalog.int4, pg_catalog.uuid, pg_catalog.uuid) to os_engine;
comment on function os.action_request(pg_catalog.uuid, pg_catalog.text, pg_catalog.int4, pg_catalog.uuid, pg_catalog.uuid) is 'door: request permission for an exact delivery or submit the fixed empty machine probe';

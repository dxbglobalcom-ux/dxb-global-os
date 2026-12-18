create or replace function os.fn_action_gates(proposal os.action_requests, maker pg_catalog.uuid, instructions pg_catalog.int4, needs_pick pg_catalog.bool) returns pg_catalog.text
  language plpgsql stable security definer set search_path = pg_catalog, pg_temp
  set plan_cache_mode = force_custom_plan
as $door$
declare
  sample_maker pg_catalog.uuid := maker;
  sample_spec pg_catalog.int4 := instructions;
  accepted pg_catalog.record;
  choice pg_catalog.record;
begin
  if not needs_pick then
    if proposal.purpose <> 'sample' or exists (
      select 1 from os.parts p where p.job_id = proposal.job_id and p.rule = 'ceo.choice'
    ) or exists (
      select 1 from os.asks a where a.job_id = proposal.job_id and a.kind = 'choice'
    ) or not exists (
      select 1 from os.desk_inputs i join os.desk_entries e on e.job_id = i.job_id and e.number = i.entry
       where i.job_id = proposal.job_id and i.spec = instructions and e.kind = 'brief'
         and not exists (select 1 from os.desk_entries s where s.job_id = e.job_id and s.replaces = e.number)
    ) then return null; end if;
    return os.fn_action_frame(array['gates', '0']);
  end if;

  -- Follow the confirmed sample back to its producer. A newer unsent
  -- version does not replace the input the client actually accepted.
  if proposal.purpose = 'final' then
    select p.id, q.id as ask_id, a.artifact, q.sending, v.part_id, a.event_at
      into accepted
      from os.part_dependencies d
      join os.parts p on p.id = d.needs_id and p.rule = 'client.approval' and p.status = 'done' and p.mandatory
      join os.asks q on q.id = (select k.id from os.asks k where k.part_id = p.id order by k.number desc limit 1)
      join os.delivery_receipts r on r.request_id = q.sending and r.part_id = p.id
      join os.action_requests a on a.id = r.request_id and a.purpose = 'sample'
      join os.artifacts v on v.job_id = a.job_id and v.number = a.artifact
      join os.desk_inputs i on i.job_id = a.job_id and i.spec = instructions and i.artifact = a.artifact
     where d.part_id = maker and a.job_id = proposal.job_id and os.fn_gate_met(p.id) = a.artifact;
    if not found then return null; end if;
    sample_maker := accepted.part_id;
    select pg_catalog.max(e.number) into sample_spec from os.desk_entries e
     where e.job_id = proposal.job_id and e.part_id = sample_maker and e.kind = 'spec';
  end if;

  select p.id, q.id as ask_id, c.picked, p.status_event_id
    into choice
    from os.part_dependencies d
    join os.parts p on p.id = d.needs_id and p.rule = 'ceo.choice' and p.status = 'done' and p.mandatory
    join os.asks q on q.id = (select k.id from os.asks k where k.part_id = p.id order by k.number desc limit 1)
    join os.choices c on c.ask_id = q.id and c.picked = os.fn_gate_met(p.id)
    join os.desk_inputs i on i.job_id = p.job_id and i.spec = sample_spec and i.artifact = c.picked
   where d.part_id = sample_maker and p.job_id = proposal.job_id;
  if not found then return null; end if;
  if proposal.purpose = 'sample' then
    return os.fn_action_frame(array['gates', '1', choice.id::pg_catalog.text,
      choice.ask_id::pg_catalog.text, choice.picked::pg_catalog.text, null]);
  end if;
  if choice.status_event_id > accepted.event_at then return null; end if;
  return os.fn_action_frame(array['gates', '2']) || (
    select pg_catalog.string_agg(os.fn_action_frame(array[g.id::pg_catalog.text, g.ask_id::pg_catalog.text,
              g.artifact::pg_catalog.text, g.sending::pg_catalog.text]), '' order by g.id)
      from (values (accepted.id, accepted.ask_id, accepted.artifact, accepted.sending),
                   (choice.id, choice.ask_id, choice.picked, null)) g(id, ask_id, artifact, sending)
  );
end
$door$;
revoke all on function os.fn_action_gates(os.action_requests, pg_catalog.uuid, pg_catalog.int4, pg_catalog.bool) from public;
comment on function os.fn_action_gates(os.action_requests, pg_catalog.uuid, pg_catalog.int4, pg_catalog.bool) is 'door of doors: prove the producer used the exact pick and any confirmed approved sample or the commissioned brief';

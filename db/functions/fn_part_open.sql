-- Hold the job while fitting a new part between its prerequisites (needs)
-- and the parts that must now depend on it (before).
create or replace function os.fn_part_open(job pg_catalog.uuid, actor pg_catalog.uuid, run pg_catalog.uuid,
  kind pg_catalog.text, origin pg_catalog.text, reason pg_catalog.text, rule pg_catalog.text,
  mandatory pg_catalog.bool, lane pg_catalog.text, seat_role pg_catalog.uuid, agent pg_catalog.uuid,
  cap pg_catalog.int4, needs pg_catalog.uuid[], before pg_catalog.uuid[]) returns pg_catalog.uuid
  language plpgsql security definer set search_path = pg_catalog, pg_temp
as $door$
declare
  parent      pg_catalog.record;
  assigned    pg_catalog.uuid := fn_part_open.agent;
  seat        pg_catalog.uuid := fn_part_open.seat_role;
  gate        pg_catalog.bool := fn_part_open.rule in ('ceo.choice', 'client.approval', 'delivery.final');
  missing     pg_catalog.bool;
  broken      pg_catalog.bool;
  unfinished  pg_catalog.bool;
  not_waiting pg_catalog.bool;
  screening   pg_catalog.uuid;
  made        pg_catalog.uuid;
begin
  if fn_part_open.job is null or fn_part_open.actor is null or
     fn_part_open.kind is null or fn_part_open.kind not in ('plan', 'work', 'check', 'walk') or
     fn_part_open.origin is null or fn_part_open.origin not in ('own', 'class', 'called') or
     fn_part_open.lane is null or fn_part_open.lane not in ('seat', 'studio', 'machine') or
     fn_part_open.cap is null or fn_part_open.cap <= 0 or fn_part_open.mandatory is null or
     (fn_part_open.rule in ('halal.screen', 'delivery.screen') and
       (fn_part_open.kind <> 'check' or fn_part_open.origin <> 'class' or fn_part_open.lane <> 'seat')) or
     (gate and (fn_part_open.kind <> 'work' or fn_part_open.origin <> 'class' or fn_part_open.lane <> 'seat')) or
     (not fn_part_open.mandatory and (fn_part_open.kind = 'check' or fn_part_open.origin = 'class')) then
    raise exception 'os.fn_part_open: give a job, actor and valid part instructions' using errcode = 'invalid_parameter_value';
  end if;
  if (fn_part_open.origin = 'own') <> (seat is null) or
     (fn_part_open.origin = 'own' and assigned is not null) or
     (fn_part_open.origin = 'called' and (assigned is null or fn_part_open.kind <> 'work')) or
     (fn_part_open.origin = 'called') <> (fn_part_open.reason is not null) or
     (fn_part_open.reason is not null and (pg_catalog.length(fn_part_open.reason) > 500 or
                                         fn_part_open.reason !~ '[^[:space:]]')) or
     (fn_part_open.origin = 'class') <> (fn_part_open.rule is not null) or
     (fn_part_open.rule is not null and (pg_catalog.length(fn_part_open.rule) > 64 or
       fn_part_open.rule !~ '^[a-z][a-z0-9]*(_[a-z0-9]+)*([.][a-z][a-z0-9]*(_[a-z0-9]+)*)*$')) then
    raise exception 'os.fn_part_open: give the seat, worker and grounds required for this origin'
      using errcode = 'invalid_parameter_value';
  end if;
  if exists (
    select 1 from (values (fn_part_open.needs), (fn_part_open.before)) lists(ids)
     where lists.ids is not null and (pg_catalog.cardinality(lists.ids) = 0 or
           pg_catalog.array_ndims(lists.ids) <> 1 or pg_catalog.cardinality(lists.ids) <>
           (select pg_catalog.count(distinct n.id) from pg_catalog.unnest(lists.ids) n(id)))
  ) then
    raise exception 'os.fn_part_open: name each part once per list or omit the list' using errcode = 'invalid_parameter_value';
  end if;
  if pg_catalog.current_setting('transaction_isolation') <> 'read committed' then
    raise exception 'os.fn_part_open: law.read_committed: use a read committed transaction' using errcode = 'OS001';
  end if;

  perform j.id from os.jobs j where j.id = fn_part_open.job for no key update;
  if not found then
    raise exception 'os.fn_part_open: the job has no row' using errcode = 'invalid_parameter_value';
  end if;
  select j.company_id, j.client_id, j.status, p.agent_id, a.seat_role_id into strict parent
    from os.jobs j join os.principals p on p.id = j.owner_id
    left join os.agents a on a.id = p.agent_id where j.id = fn_part_open.job;
  if parent.status in ('delivered', 'closed', 'cancelled', 'failed') then
    raise exception 'os.fn_part_open: part.job_ended: no part may open after the job ends' using errcode = 'OS001';
  end if;
  if fn_part_open.rule = 'ceo.choice' and exists (
    select 1 from os.job_completion_terms t join os.completion_profiles c on c.id = t.profile_id
     where t.job_id = fn_part_open.job and not c.choice
  ) then
    raise exception 'os.fn_part_open: part.no_choice: this profile has no design choice' using errcode = 'OS001';
  end if;
  if fn_part_open.rule = 'reply.read' then
    raise exception 'os.fn_part_open: part.reply_reserved: only a held reply may open this reading' using errcode = 'OS001';
  end if;
  if fn_part_open.rule = 'delivery.screen' and not exists (
    select 1 from os.parts p where p.job_id = fn_part_open.job and p.id = any(fn_part_open.needs) and p.kind = 'work'
  ) then
    raise exception 'os.fn_part_open: part.no_producer: the reader needs its producing part' using errcode = 'OS001';
  end if;
  if exists (
    select 1 from os.parts p where p.job_id = fn_part_open.job and p.id = any(fn_part_open.needs) and p.rule = 'delivery.final'
  ) or (fn_part_open.rule = 'delivery.final' and fn_part_open.before is not null) then
    raise exception 'os.fn_part_open: part.final_only: final delivery is terminal' using errcode = 'OS001';
  end if;
  if gate then
    if fn_part_open.rule in ('client.approval', 'delivery.final') and exists (
       select 1 from os.parts p where p.job_id = fn_part_open.job and p.rule = fn_part_open.rule
    ) and exists (
       select 1 from os.job_completion_terms t where t.job_id = fn_part_open.job and t.profile_id is not null
    ) then
      raise exception 'os.fn_part_open: part.duplicate_gate: the trial already has this gate' using errcode = 'OS001';
    end if;
    if seat is distinct from parent.seat_role_id or (assigned is not null and assigned is distinct from parent.agent_id) then
      raise exception 'os.fn_part_open: a gate needs the owner and the owner''s seat' using errcode = 'invalid_parameter_value';
    end if;
    if fn_part_open.rule in ('client.approval', 'delivery.final') and parent.client_id is null then
      raise exception 'os.fn_part_open: part.no_client: this gate needs a client' using errcode = 'OS001';
    end if;
  end if;
  if gate or fn_part_open.origin = 'own' then
    assigned := parent.agent_id;
    seat := parent.seat_role_id;
  elsif fn_part_open.origin = 'called' and assigned = parent.agent_id then
    raise exception 'os.fn_part_open: part.owner_called: the owner cannot call itself' using errcode = 'OS001';
  end if;
  if not exists (select 1 from os.seat_roles s where s.id = seat) or
     (assigned is not null and not exists (
       select 1 from os.agents a where a.id = assigned and a.seat_role_id = seat
     )) then
    raise exception 'os.fn_part_open: the part needs a valid seat and any named agent must sit in it'
      using errcode = 'invalid_parameter_value';
  end if;

  -- Keep the dependency even after the screen finishes. Taking it back
  -- must hold every part again, including a late addition.
  select p.id into screening from os.parts p where p.job_id = fn_part_open.job and p.rule = 'halal.screen';
  if found then
    if fn_part_open.rule is not distinct from 'halal.screen' then
      raise exception 'os.fn_part_open: part.screen_stands: this job already has its screening' using errcode = 'OS001';
    end if;
    if pg_catalog.array_position(fn_part_open.needs, screening) is null then
      fn_part_open.needs := pg_catalog.array_append(fn_part_open.needs, screening);
    end if;
  end if;

  select pg_catalog.bool_or(p.id is null), pg_catalog.bool_or(p.status in ('failed', 'blocked')),
         pg_catalog.bool_or(p.status <> 'done') into missing, broken, unfinished
    from pg_catalog.unnest(fn_part_open.needs) n(id)
    left join os.parts p on p.job_id = fn_part_open.job and p.id = n.id;
  if missing then
    raise exception 'os.fn_part_open: part.no_such_need: a dependency is absent from this job' using errcode = 'OS001';
  end if;
  if broken then
    raise exception 'os.fn_part_open: part.dependency_broken: repair the dependency first' using errcode = 'OS001';
  end if;
  if fn_part_open.before is not null then
    if exists (
      select 1 from os.parts p where p.job_id = fn_part_open.job and p.id = any(fn_part_open.before)
        and (p.request_id is not null or (p.rule in ('client.approval', 'delivery.final') and exists (
          select 1 from os.action_requests q where q.job_id = p.job_id and q.part_id = p.id and q.effect = 'delivery'
            and not exists (select 1 from os.action_requests n where n.previous = q.id)
            and os.fn_action_status(q.id) not in ('rejected', 'sent', 'not_sent', 'void')
        )))
    ) then
      raise exception 'os.fn_part_open: part.request_open: do not change a held delivery' using errcode = 'OS001';
    end if;
    -- Only a gate's own open run can put new work before itself.
    select pg_catalog.bool_or(p.id is null), pg_catalog.bool_or(p.status <> 'waiting' and (
             p.status = 'working' and p.rule in ('ceo.choice', 'client.approval', 'delivery.final') and
             exists (select 1 from os.runs r where r.id = fn_part_open.run and r.part_id = p.id and r.ended_at is null)
           ) is not true) into missing, not_waiting
      from pg_catalog.unnest(fn_part_open.before) b(id)
      left join os.parts p on p.job_id = fn_part_open.job and p.id = b.id;
    if missing then
      raise exception 'os.fn_part_open: part.no_such_need: a dependent is absent from this job' using errcode = 'OS001';
    end if;
    if not_waiting then
      raise exception 'os.fn_part_open: part.not_waiting: only a waiting part or this run''s gate can take a new need' using errcode = 'OS001';
    end if;
    -- Follow needs in their own direction. Visit each id once, even on a
    -- diamond or a circle already present in the standing rows.
    if exists (
      with recursive required(id) as (
        select n.id from pg_catalog.unnest(fn_part_open.needs) n(id)
        union
        select d.needs_id from required r join os.part_dependencies d on d.part_id = r.id
         where d.job_id = fn_part_open.job
      )
      select 1 from required r where r.id = any(fn_part_open.before)
    ) then
      raise exception 'os.fn_part_open: part.circle: a part cannot depend on itself' using errcode = 'OS001';
    end if;
  end if;
  if not exists (select 1 from os.principals p where p.id = fn_part_open.actor) or
     (fn_part_open.run is not null and not exists (select 1 from os.runs r where r.id = fn_part_open.run)) then
    raise exception 'os.fn_part_open: name an existing actor and run where given' using errcode = 'invalid_parameter_value';
  end if;

  made := pg_catalog.gen_random_uuid();
  insert into os.parts (id, job_id, company_id, kind, origin, reason, rule, mandatory, lane,
                        seat_role_id, agent_id, status, attempts, cap)
  values (made, fn_part_open.job, parent.company_id, fn_part_open.kind, fn_part_open.origin, fn_part_open.reason,
          fn_part_open.rule, fn_part_open.mandatory, fn_part_open.lane, seat, assigned, 'waiting', 0, fn_part_open.cap);
  if fn_part_open.needs is not null or fn_part_open.before is not null then
    insert into os.part_dependencies (part_id, needs_id, job_id)
    select made, n.id, fn_part_open.job from pg_catalog.unnest(fn_part_open.needs) n(id)
    union all
    select b.id, made, fn_part_open.job from pg_catalog.unnest(fn_part_open.before) b(id);
  end if;
  perform os.fn_event('part.opened', fn_part_open.actor, null, null, null, made, fn_part_open.run,
                      pg_catalog.jsonb_build_object('kind', fn_part_open.kind, 'origin', fn_part_open.origin), false);
  if unfinished is not true then
    perform os.part_transition(made, 'ready', fn_part_open.actor, fn_part_open.run, null);
  end if;
  return made;
end
$door$;
revoke all on function os.fn_part_open(pg_catalog.uuid, pg_catalog.uuid, pg_catalog.uuid, pg_catalog.text, pg_catalog.text, pg_catalog.text, pg_catalog.text, pg_catalog.bool, pg_catalog.text, pg_catalog.uuid, pg_catalog.uuid, pg_catalog.int4, pg_catalog.uuid[], pg_catalog.uuid[]) from public;
comment on function os.fn_part_open(pg_catalog.uuid, pg_catalog.uuid, pg_catalog.uuid, pg_catalog.text, pg_catalog.text, pg_catalog.text, pg_catalog.text, pg_catalog.bool, pg_catalog.text, pg_catalog.uuid, pg_catalog.uuid, pg_catalog.int4, pg_catalog.uuid[], pg_catalog.uuid[]) is 'door of doors: open a part after its needs and before the parts that depend on it';

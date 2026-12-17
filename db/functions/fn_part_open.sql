-- A dependency can point only to a part already here. Hold the job while
-- judging all of them and leave the new part waiting until they are done.
create or replace function os.fn_part_open(job pg_catalog.uuid, actor pg_catalog.uuid, run pg_catalog.uuid,
  kind pg_catalog.text, origin pg_catalog.text, reason pg_catalog.text, rule pg_catalog.text,
  mandatory pg_catalog.bool, lane pg_catalog.text, seat_role pg_catalog.uuid, agent pg_catalog.uuid,
  cap pg_catalog.int4, needs pg_catalog.uuid[]) returns pg_catalog.uuid
  language plpgsql security definer set search_path = pg_catalog, pg_temp
as $door$
declare
  parent      pg_catalog.record;
  assigned    pg_catalog.uuid := fn_part_open.agent;
  seat        pg_catalog.uuid := fn_part_open.seat_role;
  missing     pg_catalog.bool;
  broken      pg_catalog.bool;
  unfinished  pg_catalog.bool;
  made        pg_catalog.uuid;
begin
  if fn_part_open.job is null or fn_part_open.actor is null or
     fn_part_open.kind is null or fn_part_open.kind not in ('plan', 'work', 'check', 'walk') or
     fn_part_open.origin is null or fn_part_open.origin not in ('own', 'class', 'called') or
     fn_part_open.lane is null or fn_part_open.lane not in ('seat', 'studio', 'machine') or
     fn_part_open.cap is null or fn_part_open.cap <= 0 or fn_part_open.mandatory is null or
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
  if fn_part_open.needs is not null and (pg_catalog.cardinality(fn_part_open.needs) = 0 or
     pg_catalog.array_ndims(fn_part_open.needs) <> 1 or
     pg_catalog.cardinality(fn_part_open.needs) <> (
       select pg_catalog.count(distinct n.id) from pg_catalog.unnest(fn_part_open.needs) n(id)
     )) then
    raise exception 'os.fn_part_open: name each dependency once or omit the list' using errcode = 'invalid_parameter_value';
  end if;
  if pg_catalog.current_setting('transaction_isolation') <> 'read committed' then
    raise exception 'os.fn_part_open: law.read_committed: use a read committed transaction' using errcode = 'OS001';
  end if;

  perform j.id from os.jobs j where j.id = fn_part_open.job for no key update;
  if not found then
    raise exception 'os.fn_part_open: the job has no row' using errcode = 'invalid_parameter_value';
  end if;
  select j.company_id, j.status, p.agent_id, a.seat_role_id into strict parent
    from os.jobs j join os.principals p on p.id = j.owner_id
    left join os.agents a on a.id = p.agent_id where j.id = fn_part_open.job;
  if parent.status in ('delivered', 'closed', 'cancelled', 'failed') then
    raise exception 'os.fn_part_open: part.job_ended: no part may open after the job ends' using errcode = 'OS001';
  end if;
  if fn_part_open.origin = 'own' then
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
  if not exists (select 1 from os.principals p where p.id = fn_part_open.actor) or
     (fn_part_open.run is not null and not exists (select 1 from os.runs r where r.id = fn_part_open.run)) then
    raise exception 'os.fn_part_open: name an existing actor and run where given' using errcode = 'invalid_parameter_value';
  end if;

  made := pg_catalog.gen_random_uuid();
  insert into os.parts (id, job_id, company_id, kind, origin, reason, rule, mandatory, lane,
                        seat_role_id, agent_id, status, attempts, cap)
  values (made, fn_part_open.job, parent.company_id, fn_part_open.kind, fn_part_open.origin, fn_part_open.reason,
          fn_part_open.rule, fn_part_open.mandatory, fn_part_open.lane, seat, assigned, 'waiting', 0, fn_part_open.cap);
  if fn_part_open.needs is not null then
    insert into os.part_dependencies (part_id, needs_id, job_id)
    select made, n.id, fn_part_open.job from pg_catalog.unnest(fn_part_open.needs) n(id);
  end if;
  perform os.fn_event('part.opened', fn_part_open.actor, null, null, null, made, fn_part_open.run,
                      pg_catalog.jsonb_build_object('kind', fn_part_open.kind, 'origin', fn_part_open.origin), false);
  if unfinished is not true then
    perform os.part_transition(made, 'ready', fn_part_open.actor, fn_part_open.run);
  end if;
  return made;
end
$door$;
revoke all on function os.fn_part_open(pg_catalog.uuid, pg_catalog.uuid, pg_catalog.uuid, pg_catalog.text, pg_catalog.text, pg_catalog.text, pg_catalog.text, pg_catalog.bool, pg_catalog.text, pg_catalog.uuid, pg_catalog.uuid, pg_catalog.int4, pg_catalog.uuid[]) from public;
comment on function os.fn_part_open(pg_catalog.uuid, pg_catalog.uuid, pg_catalog.uuid, pg_catalog.text, pg_catalog.text, pg_catalog.text, pg_catalog.text, pg_catalog.bool, pg_catalog.text, pg_catalog.uuid, pg_catalog.uuid, pg_catalog.int4, pg_catalog.uuid[]) is 'door of doors: open one part with its dependencies and ready it only if they have finished';

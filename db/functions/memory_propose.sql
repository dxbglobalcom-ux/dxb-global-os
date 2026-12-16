-- A request belongs to one job. Hold that job through the check of the evidence,
-- the count of unanswered proposals and the write. Only acceptance needs to
-- exclude another change to the same client's memory.
create or replace function os.memory_propose(run pg_catalog.uuid, request pg_catalog.uuid, kind pg_catalog.text,
  key pg_catalog.text, replaces pg_catalog.int4, withdraws pg_catalog.bool, headline pg_catalog.text,
  body pg_catalog.text, origin pg_catalog.text, evidence pg_catalog.int4) returns pg_catalog.uuid
  language plpgsql security definer set search_path = pg_catalog, pg_temp
as $door$
declare
  controls constant pg_catalog.text := E'[\\u0001-\\u001f\\u007f-\\u009f\\u2028\\u2029\\U000e0000-\\U000e007f]';
  edges    constant pg_catalog.text := E'[\\u0020\\u00a0\\u00ad\\u061c\\u1680\\u180e\\u2000-\\u200f\\u202a-\\u202f\\u205f-\\u206f\\u3000\\ufeff]';
  service pg_catalog.uuid;
  opener  pg_catalog.uuid;
  parent  pg_catalog.uuid;
  child   pg_catalog.uuid;
  acting  pg_catalog.uuid;
  company pg_catalog.uuid;
  client  pg_catalog.uuid;
  owns_job pg_catalog.bool;
  original pg_catalog.record;
  on_front pg_catalog.bool;
  first_word pg_catalog.text;
  stale    pg_catalog.bool;
  last_version pg_catalog.int4;
  in_force pg_catalog.int4;
  made pg_catalog.uuid;
begin
  if memory_propose.run is null or memory_propose.request is null or
     memory_propose.kind is null or memory_propose.kind = '' or memory_propose.key is null or
     pg_catalog.char_length(memory_propose.key) not between 1 and 64 or
     memory_propose.key collate pg_catalog."C" !~ '^[a-z0-9]+(-[a-z0-9]+)*$' or
     memory_propose.replaces is null or memory_propose.replaces < 0 or memory_propose.withdraws is null or
     memory_propose.origin is null or memory_propose.origin not in ('inside', 'outside') or
     memory_propose.evidence is null or memory_propose.evidence < 1 then
    raise exception 'os.memory_propose: give a run, request, kind, key, version, withdrawal choice, origin and desk number'
      using errcode = 'invalid_parameter_value';
  end if;
  if memory_propose.headline is null or pg_catalog.char_length(memory_propose.headline) not between 1 and 200 or
     memory_propose.headline collate pg_catalog."C" ~ controls or
     (pg_catalog.left(memory_propose.headline, 1) || pg_catalog.right(memory_propose.headline, 1)) collate pg_catalog."C" ~ edges then
    raise exception 'os.memory_propose: give one visible line of at most 200 characters as the headline'
      using errcode = 'invalid_parameter_value';
  end if;
  if memory_propose.body is not null and (memory_propose.withdraws or pg_catalog.char_length(memory_propose.body) > 4000 or
     memory_propose.body collate pg_catalog."C" ~ E'[\\U000e0000-\\U000e007f]' or
     memory_propose.body collate pg_catalog."C" !~ E'[^\\u0001-\\u001f\\u007f-\\u009f\\u2028\\u2029\\u0020\\u00a0\\u00ad\\u061c\\u1680\\u180e\\u2000-\\u200f\\u202a-\\u202f\\u205f-\\u206f\\u3000\\ufeff]') then
    raise exception 'os.memory_propose: a body must contain visible text, fit 4000 characters and be absent on a withdrawal'
      using errcode = 'invalid_parameter_value';
  end if;
  if pg_catalog.current_setting('transaction_isolation') <> 'read committed' then
    raise exception 'os.memory_propose: law.read_committed: use a read committed transaction' using errcode = 'OS001';
  end if;
  service := os.fn_actor();
  if service is null then
    raise exception 'os.memory_propose: the session has no principal' using errcode = 'insufficient_privilege';
  end if;

  -- Only these two facts are fixed before the waits. A foreign run never holds the job.
  select r.job_id, r.opened_by into parent, opener from os.runs r where r.id = memory_propose.run;
  if not found then
    raise exception 'os.memory_propose: the run has no row' using errcode = 'invalid_parameter_value';
  end if;
  if opener <> service then
    raise exception 'os.memory_propose: run.not_yours: another service opened this run' using errcode = 'OS001';
  end if;
  perform j.id from os.jobs j where j.id = parent for no key update;
  begin
    select a.part, a.actor into strict child, acting from os.fn_run_may_act(memory_propose.run) a;
  exception when sqlstate 'OS001' or invalid_parameter_value or insufficient_privilege then
    raise exception using errcode = sqlstate,
      message = pg_catalog.replace(sqlerrm, 'os.fn_run_may_act:', 'os.memory_propose:');
  end;

  select j.company_id, j.client_id, r.agent_id is not null and j.owner_id = acting and p.kind not in ('check', 'walk')
    into strict company, client, owns_job
    from os.jobs j join os.runs r on r.job_id = j.id
    join os.parts p on p.job_id = j.id and p.id = r.part_id
   where j.id = parent and r.id = memory_propose.run;
  if not owns_job then
    raise exception 'os.memory_propose: memory.not_the_owner: only the job owner may propose a memory'
      using errcode = 'OS001';
  end if;

  select p.id, p.run_id, p.kind, p.key, p.withdraws, p.headline, p.body, p.origin, p.evidence, p.replaces
    into original from os.memory_proposals p
   where p.job_id = parent and p.request_id = memory_propose.request;
  if found then
    if original.run_id = memory_propose.run and original.kind = memory_propose.kind and
       original.key = memory_propose.key and original.replaces = memory_propose.replaces and
       original.withdraws = memory_propose.withdraws and original.headline = memory_propose.headline and
       original.body is not distinct from memory_propose.body and original.origin = memory_propose.origin and
       original.evidence = memory_propose.evidence then
      return original.id;
    end if;
    raise exception 'os.memory_propose: memory.request_reused: use a new request for different work' using errcode = 'OS001';
  end if;

  select k.front into on_front from os.memory_kinds k
   where k.slug = memory_propose.kind and k.about = case when client is null then 'company' else 'client' end;
  if not found then
    if client is null then
      raise exception 'os.memory_propose: memory.no_such_kind: choose a kind for a company job' using errcode = 'OS001';
    end if;
    raise exception 'os.memory_propose: memory.no_such_kind: choose a kind for a client job' using errcode = 'OS001';
  end if;
  if on_front and (memory_propose.key <> 'main' or pg_catalog.char_length(memory_propose.body) > 1000) then
    raise exception 'os.memory_propose: memory.front_is_short: use main and at most 1000 body characters on the front'
      using errcode = 'OS001';
  end if;
  if os.fn_looks_secret(memory_propose.key) then
    raise exception 'os.memory_propose: memory.looks_secret: change the key' using errcode = 'OS001';
  elsif os.fn_looks_secret(memory_propose.headline) then
    raise exception 'os.memory_propose: memory.looks_secret: change the headline' using errcode = 'OS001';
  end if;

  -- Only the first word can complete a label. Drop earlier assignments so
  -- the added colon cannot extend a short value already in the headline.
  first_word := pg_catalog.regexp_substr(memory_propose.body collate pg_catalog."C", E'[^\\u0009-\\u000d\\u0020\\u00a0]+');
  if os.fn_looks_secret(memory_propose.body) or
     (pg_catalog.char_length(first_word) >= 6 and (
       os.fn_looks_secret(pg_catalog.replace(memory_propose.key, '-', ' ') || ':' || first_word) or
       os.fn_looks_secret(pg_catalog.regexp_replace(memory_propose.headline collate pg_catalog."C", '^.*[:=]', '') ||
                          ':' || first_word))) then
    raise exception 'os.memory_propose: memory.looks_secret: change the body' using errcode = 'OS001';
  end if;

  select e.closes or exists (
    select 1 from os.desk_entries s where s.job_id = parent and s.replaces = e.number
  ) into stale from os.desk_entries e where e.job_id = parent and e.number = memory_propose.evidence;
  if not found then
    raise exception 'os.memory_propose: memory.no_such_evidence: this desk has no such entry' using errcode = 'OS001';
  end if;
  if stale then
    raise exception 'os.memory_propose: memory.evidence_not_in_force: cite an entry still in force' using errcode = 'OS001';
  end if;

  -- A withdrawal uses a version but leaves the next proposer looking at zero.
  select m.version, case when m.withdraws then 0 else m.version end into last_version, in_force
    from os.fn_memory_last(company, client, memory_propose.kind, memory_propose.key) m;
  if memory_propose.replaces <> coalesce(in_force, 0) or (memory_propose.withdraws and memory_propose.replaces = 0) then
    raise exception 'os.memory_propose: memory.moved_on: check the version in force before proposing a change'
      using errcode = 'OS001';
  end if;
  if (select pg_catalog.count(*) from os.memory_proposals p
       where p.job_id = parent and not exists (
         select 1 from os.memory_decisions d where d.proposal_id = p.id
       )) >= 20 then
    raise exception 'os.memory_propose: memory.too_many_waiting: this job already has twenty unanswered proposals'
      using errcode = 'OS001';
  end if;

  made := pg_catalog.gen_random_uuid();
  insert into os.memory_proposals (id, job_id, part_id, run_id, request_id, proposed_by, company_id, client_id,
                                   kind, front, key, base, replaces, withdraws, headline, body, origin, evidence, proposed_at)
  values (made, parent, child, memory_propose.run, memory_propose.request, acting, company, client,
          memory_propose.kind, on_front, memory_propose.key, coalesce(last_version, 0), memory_propose.replaces, memory_propose.withdraws,
          memory_propose.headline, memory_propose.body, memory_propose.origin, memory_propose.evidence, pg_catalog.clock_timestamp());
  perform os.fn_event('memory.proposed', acting, null, null, parent, null, memory_propose.run,
                      pg_catalog.jsonb_build_object('proposal', made), false);
  return made;
end
$door$;
revoke all on function os.memory_propose(pg_catalog.uuid, pg_catalog.uuid, pg_catalog.text, pg_catalog.text, pg_catalog.int4, pg_catalog.bool, pg_catalog.text, pg_catalog.text, pg_catalog.text, pg_catalog.int4) from public;
grant execute on function os.memory_propose(pg_catalog.uuid, pg_catalog.uuid, pg_catalog.text, pg_catalog.text, pg_catalog.int4, pg_catalog.bool, pg_catalog.text, pg_catalog.text, pg_catalog.text, pg_catalog.int4) to os_engine;
comment on function os.memory_propose(pg_catalog.uuid, pg_catalog.uuid, pg_catalog.text, pg_catalog.text, pg_catalog.int4, pg_catalog.bool, pg_catalog.text, pg_catalog.text, pg_catalog.text, pg_catalog.int4) is 'door: offer a lasting fact or a withdrawal with evidence from the job’s desk';

-- Keep the offered order with the question. A retry must reproduce
-- that order, even after the job has resumed or another gate has asked.
create or replace function os.artifact_ask(run pg_catalog.uuid, kind pg_catalog.text, about pg_catalog.text,
  artifacts pg_catalog.int4[], sending pg_catalog.uuid default null) returns pg_catalog.uuid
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
  original pg_catalog.record;
  offered  pg_catalog.int4 := pg_catalog.cardinality(artifact_ask.artifacts);
  present  pg_catalog.int8;
  standing pg_catalog.bool;
  sent pg_catalog.record;
  made     pg_catalog.uuid;
begin
  if artifact_ask.run is null or artifact_ask.kind is null or artifact_ask.kind not in ('choice', 'approval') or
     (artifact_ask.kind = 'approval') <> (artifact_ask.sending is not null) or
     pg_catalog.array_ndims(artifact_ask.artifacts) is distinct from 1 or
     pg_catalog.array_lower(artifact_ask.artifacts, 1) is distinct from 1 or
     (artifact_ask.kind = 'choice' and offered not between 2 and 10) or
     (artifact_ask.kind = 'approval' and offered <> 1) then
    raise exception 'os.artifact_ask: offer two to ten choices or one version for approval'
      using errcode = 'invalid_parameter_value';
  end if;
  if offered <> (select pg_catalog.count(distinct v.n) from pg_catalog.unnest(artifact_ask.artifacts) v(n)) then
    raise exception 'os.artifact_ask: give distinct numbers in every place' using errcode = 'invalid_parameter_value';
  end if;
  if artifact_ask.about is null or pg_catalog.char_length(artifact_ask.about) not between 1 and 200 or
     artifact_ask.about collate pg_catalog."C" ~ controls or
     (pg_catalog.left(artifact_ask.about, 1) || pg_catalog.right(artifact_ask.about, 1)) collate pg_catalog."C" ~ edges then
    raise exception 'os.artifact_ask: give one visible line of at most 200 characters as the description'
      using errcode = 'invalid_parameter_value';
  end if;
  if pg_catalog.current_setting('transaction_isolation') <> 'read committed' then
    raise exception 'os.artifact_ask: law.read_committed: use a read committed transaction' using errcode = 'OS001';
  end if;
  if os.fn_looks_secret(artifact_ask.about) then
    raise exception 'os.artifact_ask: ask.looks_secret: change the question' using errcode = 'OS001';
  end if;
  service := os.fn_actor();
  if service is null then
    raise exception 'os.artifact_ask: the session has no principal' using errcode = 'insufficient_privilege';
  end if;

  -- Only these two facts are fixed before the waits. A foreign run never holds the job.
  select r.job_id, r.opened_by into parent, opener from os.runs r where r.id = artifact_ask.run;
  if not found then
    raise exception 'os.artifact_ask: the run has no row' using errcode = 'invalid_parameter_value';
  end if;
  if opener <> service then
    raise exception 'os.artifact_ask: run.not_yours: another service opened this run' using errcode = 'OS001';
  end if;
  perform j.id from os.jobs j where j.id = parent for no key update;

  select q.id, q.kind, q.about, q.sending, array(
           select v.artifact from os.ask_versions v where v.ask_id = q.id order by v.place
         ) as versions
    into original from os.asks q where q.run_id = artifact_ask.run;
  if found then
    if original.kind = artifact_ask.kind and original.about = artifact_ask.about and
       original.versions = artifact_ask.artifacts and original.sending is not distinct from artifact_ask.sending then
      return original.id;
    end if;
    raise exception 'os.artifact_ask: ask.already_asked: this run already asked another question' using errcode = 'OS001';
  end if;
  begin
    select a.part, a.actor into strict child, acting from os.fn_run_may_act(artifact_ask.run) a;
  exception when sqlstate 'OS001' or invalid_parameter_value or insufficient_privilege then
    raise exception using errcode = sqlstate,
      message = pg_catalog.replace(sqlerrm, 'os.fn_run_may_act:', 'os.artifact_ask:');
  end;
  if not exists (
    select 1 from os.parts p join os.jobs j on j.id = p.job_id
     where p.id = child and p.origin = 'class' and j.owner_id = acting
       and p.rule = case artifact_ask.kind when 'choice' then 'ceo.choice' else 'client.approval' end
  ) then
    raise exception 'os.artifact_ask: ask.no_gate: only the matching gate can ask' using errcode = 'OS001';
  end if;
  if artifact_ask.kind = 'choice' then
    select pg_catalog.count(*), pg_catalog.bool_and(v.in_force) into present, standing
      from os.fn_artifacts(parent) v where v.number = any(artifact_ask.artifacts);
    if present <> offered then
      raise exception 'os.artifact_ask: artifact.no_such: this job lacks an offered version' using errcode = 'OS001';
    end if;
    if not standing then
      raise exception 'os.artifact_ask: artifact.not_in_force: offer only versions in force' using errcode = 'OS001';
    end if;
  else
    -- Supersession is ordered by confirmed proposals. An unsent
    -- revision cannot change what the client saw.
    select a.id, s.artifact into sent from os.action_requests a
      join os.delivery_receipts s on s.request_id = a.id
     where a.job_id = parent and a.part_id = child and a.purpose = 'sample'
     order by a.number desc limit 1;
    if not found or sent.id <> artifact_ask.sending then
      raise exception 'os.artifact_ask: ask.no_receipt: name the latest confirmed sample' using errcode = 'OS001';
    end if;
    if sent.artifact <> artifact_ask.artifacts[1] then
      raise exception 'os.artifact_ask: ask.other_version: ask about the version sent' using errcode = 'OS001';
    end if;
    if exists (select from os.asks q where q.sending = sent.id) then
      raise exception 'os.artifact_ask: ask.sending_used: this sending already has a question' using errcode = 'OS001';
    end if;
  end if;

  made := pg_catalog.gen_random_uuid();
  insert into os.asks (id, kind, job_id, part_id, run_id, about, asked_by, asked_at, sending)
  values (made, artifact_ask.kind, parent, child, artifact_ask.run, artifact_ask.about,
          acting, pg_catalog.clock_timestamp(), artifact_ask.sending);
  insert into os.ask_versions (ask_id, job_id, artifact, place)
    select made, parent, v.n, v.pos::pg_catalog.int4
      from pg_catalog.unnest(artifact_ask.artifacts) with ordinality v(n, pos);
  if artifact_ask.kind = 'choice' then
    perform os.fn_event('choice.asked', acting, null, null, null, child, artifact_ask.run,
                        pg_catalog.jsonb_build_object('ask', made), true);
  else
    perform os.fn_event('approval.asked', acting, null, null, null, child, artifact_ask.run,
                        pg_catalog.jsonb_build_object('ask', made), false);
  end if;
  perform os.job_transition(parent, 'waiting', acting, artifact_ask.kind, artifact_ask.run);
  return made;
end
$door$;
revoke all on function os.artifact_ask(pg_catalog.uuid, pg_catalog.text, pg_catalog.text, pg_catalog.int4[], pg_catalog.uuid) from public;
grant execute on function os.artifact_ask(pg_catalog.uuid, pg_catalog.text, pg_catalog.text, pg_catalog.int4[], pg_catalog.uuid) to os_engine;
comment on function os.artifact_ask(pg_catalog.uuid, pg_catalog.text, pg_catalog.text, pg_catalog.int4[], pg_catalog.uuid) is 'door: ask the CEO about current choices or the client about the latest confirmed sample';

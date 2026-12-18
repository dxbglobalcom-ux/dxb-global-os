-- A check names a version. Independence is wider: the checker must
-- have made no version of this name, even in a run that broke.
create or replace function os.artifact_check(run pg_catalog.uuid, artifact pg_catalog.int4, passed pg_catalog.bool, words pg_catalog.text) returns pg_catalog.text
  language plpgsql security definer set search_path = pg_catalog, pg_temp
as $door$
declare
  service pg_catalog.uuid;
  opener  pg_catalog.uuid;
  parent  pg_catalog.uuid;
  child   pg_catalog.uuid;
  acting  pg_catalog.uuid;
  original pg_catalog.record;
  target   pg_catalog.record;
  compared pg_catalog.bool;
  answer   pg_catalog.text := case when artifact_check.passed then 'passed' else 'failed' end;
begin
  if artifact_check.run is null or artifact_check.artifact is null or artifact_check.passed is null or
     (not artifact_check.passed and artifact_check.words is null) or
     pg_catalog.char_length(artifact_check.words) not between 1 and 1000 or
     artifact_check.words collate pg_catalog."C" ~ E'[\\U000e0000-\\U000e007f]' or
     artifact_check.words collate pg_catalog."C" !~ E'[^\\u0001-\\u001f\\u007f-\\u009f\\u2028\\u2029\\u0020\\u00a0\\u00ad\\u061c\\u1680\\u180e\\u2000-\\u200f\\u202a-\\u202f\\u205f-\\u206f\\u3000\\ufeff]' then
    raise exception 'os.artifact_check: give a run, a version, a result and words for any failure'
      using errcode = 'invalid_parameter_value';
  end if;
  if pg_catalog.current_setting('transaction_isolation') <> 'read committed' then
    raise exception 'os.artifact_check: law.read_committed: use a read committed transaction' using errcode = 'OS001';
  end if;
  if os.fn_looks_secret(artifact_check.words) then
    raise exception 'os.artifact_check: check.looks_secret: change the words' using errcode = 'OS001';
  end if;
  service := os.fn_actor();
  if service is null then
    raise exception 'os.artifact_check: the session has no principal' using errcode = 'insufficient_privilege';
  end if;

  -- Only these two facts are fixed before the waits. A foreign run never holds the job.
  select r.job_id, r.opened_by into parent, opener from os.runs r where r.id = artifact_check.run;
  if not found then
    raise exception 'os.artifact_check: the run has no row' using errcode = 'invalid_parameter_value';
  end if;
  if opener <> service then
    raise exception 'os.artifact_check: run.not_yours: another service opened this run' using errcode = 'OS001';
  end if;
  perform j.id from os.jobs j where j.id = parent for no key update;

  select c.passed, c.words into original from os.artifact_checks c
   where c.run_id = artifact_check.run and c.artifact = artifact_check.artifact;
  if found then
    if original.passed = artifact_check.passed and original.words is not distinct from artifact_check.words then
      return answer;
    end if;
    raise exception 'os.artifact_check: check.already_said: the run gave another result' using errcode = 'OS001';
  end if;
  begin
    select a.part, a.actor into strict child, acting from os.fn_run_may_act(artifact_check.run) a;
  exception when sqlstate 'OS001' or invalid_parameter_value or insufficient_privilege then
    raise exception using errcode = sqlstate,
      message = pg_catalog.replace(sqlerrm, 'os.fn_run_may_act:', 'os.artifact_check:');
  end;
  if not exists (
    select 1 from os.parts p join os.runs r on r.part_id = p.id
     where p.id = child and r.id = artifact_check.run and r.agent_id is not null
       and p.kind in ('check', 'walk') and p.rule is distinct from 'halal.screen'
       and p.rule is distinct from 'delivery.screen'
  ) then
    raise exception 'os.artifact_check: check.not_a_checker: an agent must check the work' using errcode = 'OS001';
  end if;

  select v.name, v.in_force, v.hash, v.part into target
    from os.fn_artifacts(parent) v where v.number = artifact_check.artifact;
  if not found then
    raise exception 'os.artifact_check: artifact.no_such: this job has no such version' using errcode = 'OS001';
  end if;
  if not target.in_force then
    raise exception 'os.artifact_check: artifact.not_in_force: check the version in force' using errcode = 'OS001';
  end if;
  if exists (
    select 1 from os.artifacts v where v.job_id = parent and v.name = target.name and v.made_by = acting
  ) then
    raise exception 'os.artifact_check: check.own_work: another worker must check this work' using errcode = 'OS001';
  end if;

  -- The checker reports the comparison on its own run and this
  -- producer's current instructions. A failed comparison is a finding.
  if exists (
    select from os.job_completion_terms t join os.completion_profiles p on p.id = t.profile_id
      join os.parts c on c.job_id = t.job_id and c.id = child and c.rule = any(p.check_rules)
     where t.job_id = parent and p.trial in ('client_program', 'internal_program')
  ) then
    select pg_catalog.bool_and(x.matched) into compared from os.program_executions x
     where x.job_id = parent and x.part_id = child and x.run_id = artifact_check.run and x.actor_id = acting
       and x.purpose = 'check' and x.artifact = artifact_check.artifact and x.manifest_hash = target.hash
       and x.spec = (select pg_catalog.max(e.number) from os.desk_entries e
                      where e.job_id = parent and e.part_id = target.part and e.kind = 'spec');
    if compared is null then
      raise exception 'os.artifact_check: program.no_report: publish this run''s execution first' using errcode = 'OS001';
    end if;
    if compared <> artifact_check.passed then
      raise exception 'os.artifact_check: program.check_disagrees: use the execution result' using errcode = 'OS001';
    end if;
  end if;

  insert into os.artifact_checks (job_id, artifact, part_id, run_id, passed, words, checked_by, checked_at)
  values (parent, artifact_check.artifact, child, artifact_check.run, artifact_check.passed, artifact_check.words,
          acting, pg_catalog.clock_timestamp());
  perform os.fn_event('artifact.checked', acting, null, null, null, child, artifact_check.run,
                      pg_catalog.jsonb_build_object('artifact', artifact_check.artifact, 'passed', artifact_check.passed), false);
  return answer;
end
$door$;
revoke all on function os.artifact_check(pg_catalog.uuid, pg_catalog.int4, pg_catalog.bool, pg_catalog.text) from public;
grant execute on function os.artifact_check(pg_catalog.uuid, pg_catalog.int4, pg_catalog.bool, pg_catalog.text) to os_engine;
comment on function os.artifact_check(pg_catalog.uuid, pg_catalog.int4, pg_catalog.bool, pg_catalog.text) is 'door: record a check of one version by an independent worker';

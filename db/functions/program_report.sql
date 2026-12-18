-- The trusted runner supplies only the captured output. The program,
-- fixture and expectation follow from the call and the producer's spec.
create or replace function os.program_report(run pg_catalog.uuid, call pg_catalog.uuid,
  case_id pg_catalog.uuid, output pg_catalog.bytea) returns pg_catalog.text
  language plpgsql security definer set search_path = pg_catalog, pg_temp
as $door$
declare
  parent pg_catalog.uuid;
  child pg_catalog.uuid;
  acting pg_catalog.uuid;
  original os.program_executions;
  measured pg_catalog.record;
  scenario os.program_cases;
  assignment pg_catalog.record;
  version_read pg_catalog.record;
  check_call pg_catalog.uuid;
  digest pg_catalog.text;
begin
  if $1 is null or $2 is null or $3 is null or $4 is null or pg_catalog.octet_length($4) > 1048576 then
    raise exception 'os.program_report: name the run, completed call, case and bounded output'
      using errcode = 'invalid_parameter_value';
  end if;
  begin
    parent := os.fn_action_worker($1);
    -- A lost response to an exact report remains recoverable by the
    -- original opener. Only a new report requires a still-current run.
    select x.* into original from os.program_executions x where x.call_id = $2 and x.run_id = $1;
    if found then
      if original.case_id = $3 and original.actual = $4 then return original.actual_hash; end if;
      raise exception 'os.program_report: program.report_changed: the captured report is already fixed' using errcode = 'OS001';
    end if;
    select m.part, m.actor into strict child, acting from os.fn_run_may_act($1) m;
  exception when sqlstate 'OS001' or invalid_parameter_value or insufficient_privilege then
    raise exception using errcode = sqlstate,
      message = pg_catalog.replace(pg_catalog.replace(sqlerrm, 'os.fn_action_worker:', 'os.program_report:'),
                                   'os.fn_run_may_act:', 'os.program_report:');
  end;

  select u.*, u.xmin as writer into measured from os.tool_calls u where u.id = $2 and u.run_id = $1;
  if not found then
    raise exception 'os.program_report: program.wrong_call: the run must own this call' using errcode = 'OS001';
  end if;
  if measured.outcome is distinct from 'done' or measured.ended_at is null then
    raise exception 'os.program_report: program.call_incomplete: commit a successful call before reporting'
      using errcode = 'OS001';
  end if;
  select c.* into scenario from os.program_cases c where c.id = $3;
  if not found then
    raise exception 'os.program_report: program.no_case: the case does not exist' using errcode = 'OS001';
  end if;
  select p.rule, p.seat_role_id, p.agent_id, f.recipient_id, f.seat_role_id as recipient_seat
    into assignment from os.parts p join os.job_completion_terms t on t.job_id = p.job_id
    join os.completion_profiles f on f.id = t.profile_id
   where p.id = child and p.status = 'working' and p.kind = 'check' and p.origin = 'class'
     and p.mandatory and p.lane = 'seat' and p.rule = 'program.' || scenario.purpose
     and scenario.profile_id = f.id and f.trial in ('internal_program','client_program');
  if not found then
    raise exception 'os.program_report: program.wrong_case: require the case assigned to this part' using errcode = 'OS001';
  end if;
  if not exists (
    select from os.principals worker join os.agents a on a.id = worker.agent_id
     where worker.id = acting and a.seat_role_id = assignment.seat_role_id and a.status = 'active'
       and (assignment.agent_id is null or assignment.agent_id = a.id)
  ) or (scenario.purpose = 'use' and
        (scenario.recipient_id is distinct from acting or assignment.recipient_id is distinct from acting or
         assignment.recipient_seat is distinct from assignment.seat_role_id)) then
    raise exception 'os.program_report: program.not_assigned: use requires the assigned worker' using errcode = 'OS001';
  end if;
  if os.fn_current_fact(measured.writer, measured.ended_at) then
    raise exception 'os.program_report: program.call_incomplete: commit a successful call before reporting'
      using errcode = 'OS001';
  end if;
  if scenario.tool_id <> measured.tool_id or not exists (
    select from os.seat_role_tools g where g.seat_role_id = assignment.seat_role_id and g.tool_id = scenario.tool_id
  ) then
    raise exception 'os.program_report: program.wrong_tool: require the authorized tool and current grant' using errcode = 'OS001';
  end if;

  select v.part, v.name, v.hash, v.checked, s.number as spec
    into version_read from os.fn_artifacts(parent) v
    join os.parts maker on maker.id = v.part and maker.rule = 'program.build'
    join os.part_dependencies d on d.part_id = child and d.needs_id = v.part
    join os.desk_entries s on s.job_id = parent and s.part_id = v.part and s.kind = 'spec' and not s.closes
   where measured.job_id = parent and v.number = measured.artifact and v.in_force
     and not exists (select from os.desk_entries newer where newer.job_id = parent and newer.replaces = s.number);
  if not found then
    raise exception 'os.program_report: program.wrong_version: measure this part''s current program' using errcode = 'OS001';
  end if;
  if not exists (
    select from os.program_inputs i where i.job_id = parent and i.spec = version_read.spec
       and i.purpose = scenario.purpose and i.case_id = scenario.id
  ) then
    raise exception 'os.program_report: program.wrong_case: the case must match this revision' using errcode = 'OS001';
  end if;
  if exists (
    select from os.artifacts a where a.job_id = parent and a.name = version_read.name and a.made_by = acting
  ) then
    raise exception 'os.program_report: program.not_assigned: require a worker independent of the maker'
      using errcode = 'OS001';
  end if;
  if scenario.purpose = 'use' then
    check_call := os.fn_program_pass(parent, measured.artifact, version_read.spec, 'check');
    if version_read.checked is distinct from 'passed' or not exists (
      select from os.program_executions x join os.runs r on r.id = x.run_id
        join os.part_dependencies d on d.needs_id = x.part_id and d.part_id = child
       where x.call_id = check_call and x.actor_id <> acting and r.ended_at <= measured.started_at
    ) then
      raise exception 'os.program_report: program.wrong_version: a distinct current pass must precede use'
        using errcode = 'OS001';
    end if;
  end if;
  if exists (
    select from os.program_executions x where x.run_id = $1 and x.artifact = measured.artifact
  ) or exists (
    select from os.artifact_checks a where a.run_id = $1 and a.artifact = measured.artifact
  ) then
    raise exception 'os.program_report: program.report_changed: this version has already been measured on the run'
      using errcode = 'OS001';
  end if;
  digest := pg_catalog.encode(pg_catalog.sha256($4), 'hex');
  insert into os.program_executions
    (job_id, part_id, run_id, call_id, case_id, spec, purpose, tool_id, actor_id, artifact, manifest_hash,
     fixture, expected, actual, fixture_hash, expected_hash, actual_hash, matched, reported_at)
  values
    (parent, child, $1, $2, $3, version_read.spec, scenario.purpose, measured.tool_id, acting, measured.artifact,
     version_read.hash, scenario.fixture, scenario.expected, $4, scenario.fixture_hash, scenario.expected_hash,
     digest, scenario.expected = $4, pg_catalog.clock_timestamp());
  return digest;
end
$door$;
revoke all on function os.program_report(pg_catalog.uuid, pg_catalog.uuid, pg_catalog.uuid, pg_catalog.bytea) from public;
grant execute on function os.program_report(pg_catalog.uuid, pg_catalog.uuid, pg_catalog.uuid, pg_catalog.bytea) to os_engine;
comment on function os.program_report(pg_catalog.uuid, pg_catalog.uuid, pg_catalog.uuid, pg_catalog.bytea)
  is 'door: publish one trusted program execution against the exact case bound to its instructions';

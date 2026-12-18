-- Only the last run of the required part can supply a comparison. The
-- check needs its independent verdict too. Use names its actual recipient.
create or replace function os.fn_program_pass(job pg_catalog.uuid, artifact pg_catalog.int4,
  spec pg_catalog.int4, purpose pg_catalog.text) returns pg_catalog.uuid
  language plpgsql stable security definer set search_path = pg_catalog, pg_temp
as $door$
begin
  return (
    select x.call_id from os.program_executions x
      join os.parts p on p.id = x.part_id and p.job_id = x.job_id and p.status = 'done'
      join os.runs r on r.id = x.run_id and r.outcome = 'done'
      join os.principals worker on worker.id = x.actor_id and worker.agent_id = r.agent_id
      join os.job_completion_terms t on t.job_id = x.job_id
      join os.completion_profiles profile on profile.id = t.profile_id
      join os.program_cases c on c.id = x.case_id and c.profile_id = t.profile_id
      join os.tool_calls u on u.id = x.call_id and u.outcome = 'done'
      join os.artifacts v on v.job_id = x.job_id and v.number = x.artifact
      join os.part_dependencies d on d.part_id = p.id and d.needs_id = v.part_id
     where x.job_id = $1 and x.artifact = $2 and x.spec = $3 and x.purpose = $4 and x.matched
       and p.kind = 'check' and p.rule = 'program.' || $4 and p.mandatory and p.lane = 'seat'
       and r.id = (select z.id from os.runs z where z.part_id = p.id order by z.number desc limit 1)
       and case x.purpose
         when 'check' then x.actor_id <> v.made_by and exists (
           select from os.artifact_checks a where a.run_id = r.id and a.artifact = x.artifact
             and a.passed and a.checked_by = x.actor_id)
         when 'use' then profile.recipient_id = x.actor_id and p.seat_role_id = profile.seat_role_id
       end
     order by x.call_id limit 1
  );
end
$door$;
revoke all on function os.fn_program_pass(pg_catalog.uuid, pg_catalog.int4, pg_catalog.int4, pg_catalog.text) from public;
comment on function os.fn_program_pass(pg_catalog.uuid, pg_catalog.int4, pg_catalog.int4, pg_catalog.text)
  is 'door of doors: identify a successful current execution of the bound program case';

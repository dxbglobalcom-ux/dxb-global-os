-- Count the last run of a finished part only if that run succeeded.
-- The same reading decides which versions stand and which checks count.
create or replace function os.fn_artifacts(job pg_catalog.uuid) returns table (
  number pg_catalog.int4, name pg_catalog.text, version pg_catalog.int4, about pg_catalog.text,
  hash pg_catalog.text, part pg_catalog.uuid, made_by pg_catalog.uuid, in_force pg_catalog.bool,
  latest pg_catalog.int4, checked pg_catalog.text, chosen pg_catalog.bool, approved pg_catalog.bool)
  language plpgsql stable security definer set search_path = pg_catalog, pg_temp
  set plan_cache_mode = force_custom_plan
as $door$
begin
  return query
  with finished as (
    select last_run.id
      from os.parts p cross join lateral (
        select r.id, r.outcome from os.runs r where r.part_id = p.id order by r.number desc limit 1
      ) last_run
     where p.job_id = $1 and p.status = 'done' and last_run.outcome = 'done'
  ), standing as (
    select distinct on (v.name) v.name, v.number
      from os.artifacts v join finished f on f.id = v.run_id
     where v.job_id = $1 order by v.name, v.version desc
  ), checks as (
    select c.artifact, case when pg_catalog.bool_and(c.passed) then 'passed' else 'failed' end as result
      from os.artifact_checks c join finished f on f.id = c.run_id
     where c.job_id = $1 group by c.artifact
  ), picks as (
    select distinct os.fn_gate_met(p.id) as artifact from os.parts p
     where p.job_id = $1 and p.rule = 'ceo.choice'
  ), answers as (
    -- One question at a time. Its number orders the answers, and
    -- fn_approval_give rejects conflicting messages sent earlier or at a tie.
    select distinct on (a.artifact) a.artifact, a.approved
      from os.approvals a join os.asks q on q.id = a.ask_id
     where a.job_id = $1 and q.job_id = $1 order by a.artifact, q.number desc
  )
  select v.number, v.name, v.version, v.about, v.hash, v.part_id, v.made_by,
         coalesce(s.number = v.number, false), s.number, c.result,
         k.artifact is not null, coalesce(a.approved, false)
    from os.artifacts v
    left join standing s on s.name = v.name
    left join checks c on c.artifact = v.number
    left join picks k on k.artifact = v.number
    left join answers a on a.artifact = v.number
   where v.job_id = $1 order by v.number;
end
$door$;
revoke all on function os.fn_artifacts(pg_catalog.uuid) from public;
comment on function os.fn_artifacts(pg_catalog.uuid) is 'door of doors: list the versions of one job with their standing, checks, choices and approvals';

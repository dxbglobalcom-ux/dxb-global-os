create or replace function os.fn_action_desk(proposal os.action_requests) returns table (issue pg_catalog.text, proof pg_catalog.text)
  language plpgsql stable security definer set search_path = pg_catalog, pg_temp
  set plan_cache_mode = force_custom_plan
as $door$
declare
  reviewed os.desk_reads%rowtype;
  spec_number pg_catalog.int4;
  release_entry pg_catalog.int4;
  invalid pg_catalog.bool;
  inputs pg_catalog.text;
  decisions pg_catalog.text;
  movement pg_catalog.text;
begin
  issue := 'desk_moved';
  select r.* into reviewed from os.desk_reads r
   where r.run_id = proposal.run_id and r.what = 'slice' order by r.id desc limit 1;
  if not found or reviewed.id <> proposal.slice_id or reviewed.slice_key is null
     or reviewed.event_at is null or reviewed.entries = 0 or reviewed.part_id <> proposal.part_id
     or reviewed.job_id <> proposal.job_id then return next; return; end if;
  select pg_catalog.max(e.number) into spec_number from os.desk_entries e
   where e.job_id = proposal.job_id and e.part_id = proposal.part_id and e.kind = 'spec';
  select a.entry into release_entry from os.releases a
   where a.request_id = proposal.id and a.job_id = proposal.job_id;
  if spec_number is null or spec_number > reviewed.desk_at or exists (
    select 1 from os.desk_entries e
     where e.job_id = proposal.job_id and e.number > reviewed.desk_at
       and (e.kind in ('decision', 'brief', 'terms')
         or (e.kind = 'answer' and e.number is distinct from release_entry))
  ) then return next; return; end if;

  -- Only this release may replace the answer named in the reviewed spec.
  -- A result also needs the last successful run of a part still marked done.
  select pg_catalog.bool_or(case when i.entry is not null then
             e.number is null or e.closes or exists (
               select 1 from os.desk_entries n where n.job_id = i.job_id and n.replaces = i.entry
                 and (e.kind <> 'answer' or n.kind <> 'answer' or n.closes or n.number is distinct from release_entry)
             ) or (e.kind = 'result' and (p.status is distinct from 'done' or r.outcome is distinct from 'done'
                 or exists (select 1 from os.runs n where n.part_id = r.part_id and n.number > r.number)))
           else v.number is null or (not v.in_force and not exists (
             select 1 from os.parts g where g.job_id = i.job_id and g.rule in ('ceo.choice', 'client.approval')
               and os.fn_gate_met(g.id) = i.artifact
           )) end),
         os.fn_action_frame(array['inputs', pg_catalog.count(*)::pg_catalog.text]) ||
           coalesce(pg_catalog.string_agg(os.fn_action_frame(array[i.number::pg_catalog.text,
             i.entry::pg_catalog.text, i.artifact::pg_catalog.text,
             coalesce(e.run_id, a.run_id)::pg_catalog.text]), '' order by i.number), '')
    into invalid, inputs from os.desk_inputs i
    left join os.desk_entries e on e.job_id = i.job_id and e.number = i.entry
    left join os.runs r on r.id = e.run_id
    left join os.parts p on p.id = e.part_id
    left join os.artifacts a on a.job_id = i.job_id and a.number = i.artifact
    left join os.fn_artifacts(proposal.job_id) v on v.number = i.artifact
   where i.job_id = proposal.job_id and i.spec = spec_number;
  if invalid then return next; return; end if;

  -- One watermark covers both intervals. A version that reappears
  -- after withdrawal still lost its review at the intervening event.
  with recursive relevant(id) as (
    select proposal.part_id
    union
    select dep.needs_id from relevant t join os.part_dependencies dep on dep.part_id = t.id
  ), named as (
    select coalesce(e.from_part_id, a.part_id) as part_id, a.name
      from os.desk_inputs i
      left join os.desk_entries e on e.job_id = i.job_id and e.number = i.entry
      left join os.artifacts a on a.job_id = i.job_id and a.number = i.artifact
     where i.job_id = proposal.job_id and i.spec = spec_number
  ), changes as (
    select pg_catalog.split_part(ev.type, '.', 2) as movement, ev.part_id, ev.run_id, ev.payload ->> 'from' as prior
      from os.events ev where ev.job_id = proposal.job_id and ev.id > reviewed.event_at
       and pg_catalog.split_part(ev.type, '.', 1) = 'part' and ev.part_id is distinct from proposal.part_id
  )
  select case
    when exists (
      select 1 from changes x join os.artifacts later on later.run_id = x.run_id
        join os.artifacts original on original.job_id = proposal.job_id and original.number = proposal.artifact
       where x.movement = 'done' and later.name = original.name
    ) then 'version'
    when exists (
      select 1 from changes x join os.artifact_checks c on c.run_id = x.run_id
       where x.movement = 'done' and c.artifact = proposal.artifact
    ) then 'check'
    when exists (
      select 1 from changes x where
         ((x.prior = 'done' or x.movement = 'opened') and (x.part_id in (select t.id from relevant t)
           or x.part_id in (select n.part_id from named n)))
         or (x.movement = 'done' and exists (
           select 1 from os.artifacts a join named n on n.name = a.name where a.run_id = x.run_id
         ))
    ) then 'desk'
  end into movement;
  if movement is not null then
    if proposal.number is not null then issue := movement; end if;
    return next; return;
  end if;
  select os.fn_action_frame(array['decisions', pg_catalog.count(*)::pg_catalog.text]) ||
         coalesce(pg_catalog.string_agg(os.fn_action_frame(array[e.number::pg_catalog.text]), '' order by e.number), '')
    into decisions from os.desk_entries e
   where e.job_id = proposal.job_id and e.kind = 'decision' and not e.closes
     and not exists (select 1 from os.desk_entries n where n.job_id = e.job_id and n.replaces = e.number);
  proof := os.fn_action_frame(array['evidence-v1', 'spec', '1', spec_number::pg_catalog.text]) || inputs || decisions;
  issue := null;
  return next;
end
$door$;
revoke all on function os.fn_action_desk(os.action_requests) from public;
comment on function os.fn_action_desk(os.action_requests) is 'door of doors: verify the reviewed slice, all named inputs and durable changes since the worker read them';

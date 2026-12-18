-- Use the parts and needs read together by the birth, even if the type
-- changes while the job opens.
create or replace function os.fn_first_parts(job pg_catalog.uuid, actor pg_catalog.uuid, run pg_catalog.uuid,
  parts os.job_type_parts[], needs os.job_type_part_needs[]) returns pg_catalog.void
  language plpgsql security definer set search_path = pg_catalog, pg_temp
as $door$
declare
  position_in_list pg_catalog.int4;
  template os.job_type_parts;
  opened   pg_catalog.uuid[];
  required pg_catalog.uuid[];
  child    pg_catalog.uuid;
  recipient pg_catalog.uuid;
begin
  -- Only the named recipient performs the trial use. The principal
  -- and profile are fixed, and the birth has already checked the seat.
  select r.agent_id into recipient from os.job_completion_terms t
    join os.completion_profiles p on p.id = t.profile_id
    join os.principals r on r.id = p.recipient_id
   where t.job_id = fn_first_parts.job and p.trial = 'internal_program';
  -- Sort the places alone. A type may leave gaps in its numbering.
  for position_in_list in
    select n.idx from pg_catalog.generate_subscripts(fn_first_parts.parts, 1) n(idx) order by (fn_first_parts.parts[n.idx]).place
  loop
    template := fn_first_parts.parts[position_in_list];
    select pg_catalog.array_agg(opened[n.needs_place]) into required
      from pg_catalog.unnest(fn_first_parts.needs) n where n.place = template.place;
    child := os.fn_part_open(fn_first_parts.job, fn_first_parts.actor, fn_first_parts.run, template.kind, template.origin, null,
      template.rule, template.mandatory, template.lane, template.seat_role_id,
      case when template.rule = 'program.use' then recipient end, template.cap, required, null);
    opened[template.place] := child;
    perform os.fn_desk_write(fn_first_parts.job, null, null, fn_first_parts.actor, pg_catalog.gen_random_uuid(), 'spec',
      child, template.headline, template.body, null, false, null, null, null);
  end loop;
end
$door$;
revoke all on function os.fn_first_parts(pg_catalog.uuid, pg_catalog.uuid, pg_catalog.uuid, os.job_type_parts[], os.job_type_part_needs[]) from public;
comment on function os.fn_first_parts(pg_catalog.uuid, pg_catalog.uuid, pg_catalog.uuid, os.job_type_parts[], os.job_type_part_needs[]) is 'door of doors: open the starting parts and write their instructions in place order';

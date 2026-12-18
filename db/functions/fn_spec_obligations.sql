-- Only the spec writer calls this, after storing an effective producer
-- instruction. Inputs remain attached to that number if it is replaced.
create or replace function os.fn_spec_obligations(job pg_catalog.uuid, part pg_catalog.uuid, spec pg_catalog.int4)
  returns pg_catalog.void
  language plpgsql security definer set search_path = pg_catalog, pg_temp
as $door$
declare
  producer pg_catalog.text;
  profile pg_catalog.uuid;
  trial pg_catalog.text;
  inputs pg_catalog.int4;
begin
  select p.rule, f.id, f.trial into producer, profile, trial
    from os.parts p join os.job_completion_terms t on t.job_id = p.job_id
    join os.completion_profiles f on f.id = t.profile_id
   where p.job_id = $1 and p.id = $2 and p.origin = 'class' and p.kind = 'work'
     and p.rule in ('site.merge', 'program.build');
  if not found then return; end if;
  insert into os.correction_inputs(job_id, spec, correction_id)
    select $1, $3, c.correction_id from os.fn_open_corrections($1) c
     where exists (select 1 from os.part_dependencies d where d.job_id = $1
                     and d.part_id = c.part_id and d.needs_id = $2);
  if producer = 'program.build' and trial in ('client_program', 'internal_program') then
    -- Inspect and bind the chosen cases in one statement. An ambiguous
    -- purpose cannot be satisfied by two fixtures for another purpose.
    insert into os.program_inputs(job_id, spec, purpose, case_id)
      select $1, $3, match.purpose, match.id
        from (
          select c.purpose, c.id, pg_catalog.count(*) over (partition by c.purpose) as choices
            from os.desk_entries e join os.program_cases c on c.profile_id = profile
             and c.instructions collate pg_catalog."C" = e.body
           where e.job_id = $1 and e.number = $3 and e.part_id = $2 and e.kind = 'spec' and not e.closes
             and (c.purpose = 'check' or (trial = 'internal_program' and c.purpose = 'use'))
        ) match where match.choices = 1;
    get diagnostics inputs = row_count;
    if inputs <> (case trial when 'internal_program' then 2 else 1 end) then
      raise exception 'os.fn_desk_write: program.no_case: the producer needs one trusted case for each purpose'
        using errcode = 'OS001';
    end if;
  end if;
end
$door$;
revoke all on function os.fn_spec_obligations(pg_catalog.uuid, pg_catalog.uuid, pg_catalog.int4) from public;
comment on function os.fn_spec_obligations(pg_catalog.uuid, pg_catalog.uuid, pg_catalog.int4) is 'door of doors: pin the open corrections and trusted execution cases to one producer spec';

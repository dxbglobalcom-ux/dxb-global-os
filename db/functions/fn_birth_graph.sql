-- Validate the actual initial places, including each edge in each
-- round. The sample and final have separate readers with the same rule.
create or replace function os.fn_birth_graph(policy os.completion_profiles, owner_seat pg_catalog.uuid,
  parts os.job_type_parts[], needs os.job_type_part_needs[]) returns pg_catalog.bool
  language plpgsql stable security definer set search_path = pg_catalog, pg_temp
as $door$
declare
  site pg_catalog.bool := policy.trial = 'site';
  internal pg_catalog.bool := policy.trial = 'internal_program';
  quality pg_catalog.text[];
  required pg_catalog.text[];
  producer os.job_type_parts;
  gate os.job_type_parts;
  reader os.job_type_parts;
  inspection os.job_type_parts;
  prior_place pg_catalog.int4;
  inspect_places pg_catalog.int4[];
  check_rule pg_catalog.text;
  round_number pg_catalog.int4;
begin
  if site then
    quality := array['site.browser','site.walk1','site.walk2','site.walk3','site.walk4','site.visual'];
    required := array['halal.screen','ceo.choice','site.merge','delivery.screen','client.approval'] || quality;
    if policy.final then
      quality := quality || array['final.check'];
      required := required || array['final.build','final.check','delivery.final'];
    end if;
  else
    quality := array['program.check'];
    required := array['halal.screen','program.build','program.check'] ||
      case when internal then array['program.use'] else array['delivery.screen','client.approval'] end;
  end if;
  -- The installed definition cannot omit a check from the trial itself.
  if not (policy.required_rules @> required and policy.required_rules <@ required and
          pg_catalog.cardinality(policy.required_rules) = pg_catalog.cardinality(required) and
          policy.check_rules @> quality and policy.check_rules <@ quality and
          pg_catalog.cardinality(policy.check_rules) = pg_catalog.cardinality(quality)) then
    return false;
  end if;
  if exists (
    select from pg_catalog.unnest(required) r(rule)
     where (select pg_catalog.count(*) from pg_catalog.unnest(parts) t where t.rule = r.rule)
        <> case when r.rule = 'delivery.screen' and policy.final then 2 else 1 end
  ) or exists (
    select from pg_catalog.unnest(parts) t
     where (t.rule = any(required) and (t.origin <> 'class' or not t.mandatory or t.lane <> 'seat'))
        or (t.rule in ('ceo.choice','client.approval','delivery.screen','delivery.final','program.use',
                       'program.check','program.build','site.merge','final.build','final.check')
            and t.rule <> all(required))
  ) then return false; end if;

  select pg_catalog.min(t.place) into prior_place from pg_catalog.unnest(parts) t
   where t.origin = 'own' and t.kind = 'work' and t.mandatory;
  if prior_place is null then return false; end if;
  if site then
    select t.place into prior_place from pg_catalog.unnest(parts) t
     where t.rule = 'ceo.choice' and t.kind = 'work' and t.seat_role_id = owner_seat
       and exists (select from pg_catalog.unnest(needs) n where n.place = t.place and n.needs_place = prior_place);
    if not found then return false; end if;
  end if;

  for round_number in 1..(case when policy.final then 2 else 1 end) loop
    select t.* into producer from pg_catalog.unnest(parts) t
     where t.rule = case when round_number = 2 then 'final.build' when site then 'site.merge' else 'program.build' end
       and t.kind = 'work'
       and exists (select from pg_catalog.unnest(needs) n where n.place = t.place and n.needs_place = prior_place);
    if not found then return false; end if;
    inspect_places := array[]::pg_catalog.int4[];
    foreach check_rule in array quality loop
      if (round_number = 2) <> (check_rule = 'final.check') then continue; end if;
      select t.* into inspection from pg_catalog.unnest(parts) t
       where t.rule = check_rule and t.seat_role_id <> producer.seat_role_id
         and t.kind = case when check_rule like 'site.walk%' then 'walk' else 'check' end
         and exists (select from pg_catalog.unnest(needs) n where n.place = t.place and n.needs_place = producer.place);
      if not found then return false; end if;
      inspect_places := pg_catalog.array_append(inspect_places, inspection.place);
    end loop;

    if not site then
      -- Only cases for the initial instructions belong to this birth.
      -- Later corrections may already have their own distinct cases.
      if exists (
        select from pg_catalog.unnest(parts) t
         where t.rule in ('program.check','program.use') and
           (select pg_catalog.count(*) from os.program_cases c
             where c.profile_id = policy.id and c.instructions collate pg_catalog."C" = producer.body
               and c.purpose = case t.rule when 'program.check' then 'check' else 'use' end
               and (c.purpose = 'check' or c.recipient_id = policy.recipient_id)) <> 1
      ) then return false; end if;
    end if;
    if internal then
      return exists (
        select from pg_catalog.unnest(parts) t
         where t.rule = 'program.use' and t.kind = 'check' and t.seat_role_id = policy.seat_role_id
           and t.seat_role_id not in (producer.seat_role_id, inspection.seat_role_id)
           and pg_catalog.array_append(inspect_places, producer.place) <@
             array(select n.needs_place from pg_catalog.unnest(needs) n where n.place = t.place)
      );
    end if;

    select t.* into gate from pg_catalog.unnest(parts) t
     where t.rule = case when round_number = 2 then 'delivery.final' else 'client.approval' end
       and t.kind = 'work' and t.seat_role_id = owner_seat;
    if not found then return false; end if;
    select t.* into reader from pg_catalog.unnest(parts) t
     where t.rule = 'delivery.screen' and t.kind = 'check'
       and t.seat_role_id not in (owner_seat, producer.seat_role_id)
       and pg_catalog.array_append(inspect_places, producer.place) <@
         array(select n.needs_place from pg_catalog.unnest(needs) n where n.place = t.place)
       and pg_catalog.array_append(inspect_places, t.place) <@
         array(select n.needs_place from pg_catalog.unnest(needs) n where n.place = gate.place)
     order by t.place limit 1;
    if not found then return false; end if;
    prior_place := gate.place;
  end loop;
  return not policy.final or not exists (
    select from pg_catalog.unnest(needs) n where n.needs_place = gate.place
  );
end
$door$;
revoke all on function os.fn_birth_graph(os.completion_profiles, pg_catalog.uuid,
  os.job_type_parts[], os.job_type_part_needs[]) from public;
comment on function os.fn_birth_graph(os.completion_profiles, pg_catalog.uuid,
  os.job_type_parts[], os.job_type_part_needs[]) is 'door of doors: compare installed rules, independent checks and direct obligations before birth';

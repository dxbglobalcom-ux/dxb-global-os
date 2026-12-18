-- STABLE keeps the book, declarations, graph, roles and load on the
-- snapshot that supplied parts and needs. The caller has already
-- serialized a client assignment against other births for this account.
create or replace function os.fn_birth_plan(
  company pg_catalog.uuid, client pg_catalog.uuid, job_type pg_catalog.uuid,
  actor pg_catalog.uuid, run pg_catalog.uuid, outside pg_catalog.bool,
  deal pg_catalog.uuid, output pg_catalog.text, account_locked pg_catalog.bool,
  parts os.job_type_parts[], needs os.job_type_part_needs[])
  returns table (master pg_catalog.uuid, book pg_catalog.uuid, profile pg_catalog.uuid, new_seat pg_catalog.uuid)
  language plpgsql stable security definer set search_path = pg_catalog, pg_temp
as $door$
declare
  owner_seat pg_catalog.uuid;
  standing os.delivery_accounts;
  policy os.completion_profiles;
  delivery pg_catalog.bool;
begin
  select t.owner_seat_role_id into owner_seat from os.job_types t
   where t.id = job_type and exists (select from os.companies c where c.id = company)
     and exists (select from os.principals p where p.id = actor
                  and p.kind = case when outside then 'service' else 'agent' end)
     and (run is null or exists (select from os.runs r where r.id = run));
  if not found then
    raise exception 'os.job_open: give a valid company, type, acting principal and run where applicable'
      using errcode = 'invalid_parameter_value';
  end if;
  delivery := exists (select from pg_catalog.unnest(parts) t where t.rule = 'delivery.screen');
  if delivery and client is not null then
    if not account_locked then
      raise exception 'os.job_open: birth.profile_mismatch: the type changed during assignment' using errcode = 'OS001';
    end if;
    select a.* into standing from os.delivery_accounts a where a.company_id = company and a.client_id = client;
    if not found then new_seat := owner_seat; end if;
  end if;
  -- When a client has an owner, a dormant owner must be restored,
  -- never replaced by the lightest available workload.
  select p.id into master from os.agents a join os.principals p on p.agent_id = a.id
   where a.seat_role_id = owner_seat and a.status = 'active'
     and (standing.owner_id is null or (p.id = standing.owner_id and a.seat_role_id = standing.seat_role_id))
   order by (select pg_catalog.count(*) from os.jobs j where j.owner_id = p.id
              and j.status in ('received','routed','working','waiting')), a.id limit 1;
  if master is null then
    raise exception 'os.job_open: birth.no_master: the type has no active master' using errcode = 'OS001';
  end if;
  if parts is null then
    raise exception 'os.job_open: birth.no_first_part: the type has no starting instructions' using errcode = 'OS001';
  end if;
  if (select pg_catalog.count(*) = 1 and pg_catalog.bool_and(
        i.kind = 'check' and i.origin = 'class' and i.lane = 'seat' and i.seat_role_id <> owner_seat
        and i.place = (select pg_catalog.min(x.place) from pg_catalog.unnest(parts) x))
      from pg_catalog.unnest(parts) i where i.rule = 'halal.screen') is not true then
    raise exception 'os.job_open: birth.no_screening: begin with one independent screening' using errcode = 'OS001';
  end if;
  select b.id into book from os.books b where b.job_type_id = job_type order by b.version desc limit 1;
  select p.* into policy from os.completion_profiles p
   where p.company_id = company and p.job_type_id = job_type and p.book_id = book;
  if not found then
    -- Earlier types, including a standalone approval gate, remain usable.
    -- A declared trial must not silently lose its obligations on a new book.
    if delivery or exists (select from pg_catalog.unnest(parts) i where i.rule = 'delivery.final') or
       exists (select from os.completion_profiles p where p.company_id = company and p.job_type_id = job_type) or
       exists (select from os.commission_terms c where c.deal_id = deal) then
      raise exception 'os.job_open: birth.profile_mismatch: install the profile for this book' using errcode = 'OS001';
    end if;
    return next;
    return;
  end if;
  profile := policy.id;
  if policy.trial = 'internal_program' then
    if client is not null or policy.purpose collate pg_catalog."C" is distinct from output or not exists (
      select from os.principals r join os.agents a on a.id = r.agent_id
       where r.id = policy.recipient_id and a.status = 'active' and a.seat_role_id = policy.seat_role_id
    ) then
      raise exception 'os.job_open: birth.terms_mismatch: require the internal purpose and active recipient'
        using errcode = 'OS001';
    end if;
  elsif not outside or not exists (
    select from os.commission_terms c where c.deal_id = deal and c.profile_id = policy.id
       and c.output collate pg_catalog."C" = fn_birth_plan.output and c.check_rules = policy.check_rules and c.corrections
  ) then
    raise exception 'os.job_open: birth.terms_mismatch: require the agreed scope and checks for this commission'
      using errcode = 'OS001';
  end if;
  if os.fn_birth_graph(policy, owner_seat, parts, needs) is not true then
    raise exception 'os.job_open: birth.profile_mismatch: the starting work must meet each installed obligation'
      using errcode = 'OS001';
  end if;
  return next;
end
$door$;
revoke all on function os.fn_birth_plan(pg_catalog.uuid, pg_catalog.uuid, pg_catalog.uuid, pg_catalog.uuid,
  pg_catalog.uuid, pg_catalog.bool, pg_catalog.uuid, pg_catalog.text, pg_catalog.bool,
  os.job_type_parts[], os.job_type_part_needs[]) from public;
comment on function os.fn_birth_plan(pg_catalog.uuid, pg_catalog.uuid, pg_catalog.uuid, pg_catalog.uuid,
  pg_catalog.uuid, pg_catalog.bool, pg_catalog.uuid, pg_catalog.text, pg_catalog.bool,
  os.job_type_parts[], os.job_type_part_needs[]) is 'door of doors: choose the owner and pin the obligations under one birth snapshot';

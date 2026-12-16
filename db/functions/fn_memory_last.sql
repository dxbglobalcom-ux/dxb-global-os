-- The scope key finds candidates. A client and a company can have the same id,
-- so also check the company, the client (including its absence) and the proposal's
-- own flag. Only the last link can say whether the name still stands.
create or replace function os.fn_memory_last(company pg_catalog.uuid, client pg_catalog.uuid,
  wanted_kind pg_catalog.text, wanted_key pg_catalog.text) returns table (
  proposal pg_catalog.uuid, kind pg_catalog.text, key pg_catalog.text, version pg_catalog.int4,
  front pg_catalog.bool, withdraws pg_catalog.bool)
  language plpgsql stable security definer set search_path = pg_catalog, pg_temp
as $door$
begin
  if fn_memory_last.company is null or
     (fn_memory_last.wanted_kind is null) <> (fn_memory_last.wanted_key is null) or
     fn_memory_last.wanted_kind = '' or fn_memory_last.wanted_key = '' then
    raise exception 'os.fn_memory_last: give a company and either both parts of a name or neither'
      using errcode = 'invalid_parameter_value';
  end if;

  -- Keep the exact lookup separate so even a generic plan can start at this
  -- name and walk the version key backwards for a single row.
  if fn_memory_last.wanted_key is not null then
    return query
      select e.proposal_id, e.kind, e.key, e.version, k.front, p.withdraws
        from (
          select m.proposal_id, m.kind, m.key, m.version, m.client_id
            from os.memory_entries m
           where m.scope_id = coalesce(fn_memory_last.client, fn_memory_last.company)
             and m.kind = fn_memory_last.wanted_kind and m.key = fn_memory_last.wanted_key
             and m.company_id = fn_memory_last.company and m.client_id is not distinct from fn_memory_last.client
           order by m.version desc limit 1
        ) e
        join os.memory_proposals p on p.id = e.proposal_id and p.own = (e.client_id is null)
        join os.memory_kinds k on k.slug = e.kind;
  else
    return query
      select e.proposal_id, e.kind, e.key, e.version, k.front, p.withdraws
        from (
          select distinct on (m.kind, m.key) m.proposal_id, m.kind, m.key, m.version, m.client_id
            from os.memory_entries m
           where m.scope_id = coalesce(fn_memory_last.client, fn_memory_last.company)
             and m.company_id = fn_memory_last.company and m.client_id is not distinct from fn_memory_last.client
           order by m.kind desc, m.key desc, m.version desc
        ) e
        join os.memory_proposals p on p.id = e.proposal_id and p.own = (e.client_id is null)
        join os.memory_kinds k on k.slug = e.kind;
  end if;
end
$door$;
revoke all on function os.fn_memory_last(pg_catalog.uuid, pg_catalog.uuid, pg_catalog.text, pg_catalog.text) from public;
comment on function os.fn_memory_last(pg_catalog.uuid, pg_catalog.uuid, pg_catalog.text, pg_catalog.text) is 'door of doors: find the last accepted version of each requested name, including withdrawals';

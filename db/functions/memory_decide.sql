-- The job may already be over. Hold the proposal for one answer and, only
-- for an acceptance, its client or company for one successor to the last version.
create or replace function os.memory_decide(proposal pg_catalog.uuid, accept pg_catalog.bool,
  reason pg_catalog.text) returns pg_catalog.int4
  language plpgsql security definer set search_path = pg_catalog, pg_temp
as $door$
declare
  controls constant pg_catalog.text := E'[\\u0001-\\u001f\\u007f-\\u009f\\u2028\\u2029\\U000e0000-\\U000e007f]';
  edges    constant pg_catalog.text := E'[\\u0020\\u00a0\\u00ad\\u061c\\u1680\\u180e\\u2000-\\u200f\\u202a-\\u202f\\u205f-\\u206f\\u3000\\ufeff]';
  acting pg_catalog.uuid;
  offered pg_catalog.record;
  original pg_catalog.record;
  last_version pg_catalog.int4;
  made pg_catalog.int4;
begin
  -- Check his right and read his principal at the same instant, before
  -- judging even the form of the question.
  select case when os.fn_is_ceo() then os.fn_actor() end into acting;
  if acting is null then
    raise exception 'os.memory_decide: only the CEO may decide' using errcode = 'insufficient_privilege';
  end if;
  if memory_decide.proposal is null or memory_decide.accept is null or
     (not memory_decide.accept and memory_decide.reason is null) then
    raise exception 'os.memory_decide: give a proposal, an answer and a reason for a refusal'
      using errcode = 'invalid_parameter_value';
  end if;
  if memory_decide.reason is not null and (pg_catalog.char_length(memory_decide.reason) not between 1 and 300 or
     memory_decide.reason collate pg_catalog."C" ~ controls or
     (pg_catalog.left(memory_decide.reason, 1) || pg_catalog.right(memory_decide.reason, 1)) collate pg_catalog."C" ~ edges) then
    raise exception 'os.memory_decide: give one visible line of at most 300 characters as the reason'
      using errcode = 'invalid_parameter_value';
  end if;
  if pg_catalog.current_setting('transaction_isolation') <> 'read committed' then
    raise exception 'os.memory_decide: law.read_committed: use a read committed transaction' using errcode = 'OS001';
  end if;
  if os.fn_looks_secret(memory_decide.reason) then
    raise exception 'os.memory_decide: memory.looks_secret: change the reason' using errcode = 'OS001';
  end if;

  select p.id, p.job_id, p.proposed_by, p.company_id, p.client_id, p.kind, p.key, p.base into offered
    from os.memory_proposals p where p.id = memory_decide.proposal for no key update;
  if not found then
    raise exception 'os.memory_decide: the proposal has no row' using errcode = 'invalid_parameter_value';
  end if;

  -- A decision can have committed during the wait. Its own entry gives the
  -- original answer even when a later decision has taken that name again.
  select d.accepted, d.reason, e.version into original
    from os.memory_decisions d left join os.memory_entries e on e.proposal_id = d.entry_id
   where d.proposal_id = offered.id;
  if found then
    if original.accepted = memory_decide.accept and original.reason is not distinct from memory_decide.reason then
      return original.version;
    end if;
    raise exception 'os.memory_decide: memory.decided: this proposal already has a different answer' using errcode = 'OS001';
  end if;

  -- A stale proposal can still be declined. Only a new entry must meet
  -- the version left by the last holder of the scope row.
  if memory_decide.accept then
    if offered.client_id is null then
      perform c.id from os.companies c where c.id = offered.company_id for no key update;
    else
      perform c.id from os.clients c where c.id = offered.client_id for no key update;
    end if;
    select m.version into last_version
      from os.fn_memory_last(offered.company_id, offered.client_id, offered.kind, offered.key) m;
    if coalesce(last_version, 0) <> offered.base then
      raise exception 'os.memory_decide: memory.moved_on: the name has changed since this proposal'
        using errcode = 'OS001';
    end if;
  end if;

  insert into os.memory_decisions (proposal_id, proposed_by, accepted, decided_by, reason, decided_at)
  values (offered.id, offered.proposed_by, memory_decide.accept, acting, memory_decide.reason, pg_catalog.clock_timestamp());
  if not memory_decide.accept then
    perform os.fn_event('memory.refused', acting, null, null, offered.job_id, null, null,
                        pg_catalog.jsonb_build_object('proposal', offered.id), false);
    return null;
  end if;

  insert into os.memory_entries as e (proposal_id, accepted, company_id, client_id, kind, key, base, version)
  values (offered.id, true, offered.company_id, offered.client_id, offered.kind, offered.key, offered.base, offered.base + 1)
  returning e.version into strict made;
  perform os.fn_event('memory.accepted', acting, null, null, offered.job_id, null, null,
                      pg_catalog.jsonb_build_object('proposal', offered.id, 'version', made), false);
  return made;
end
$door$;
revoke all on function os.memory_decide(pg_catalog.uuid, pg_catalog.bool, pg_catalog.text) from public;
grant execute on function os.memory_decide(pg_catalog.uuid, pg_catalog.bool, pg_catalog.text) to authenticated;
comment on function os.memory_decide(pg_catalog.uuid, pg_catalog.bool, pg_catalog.text) is 'door: record the CEO’s answer and give an acceptance its next version';

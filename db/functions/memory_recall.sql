-- A run can ask by name or by page for its own job's client, or for its
-- company when the job has no client. A page resumes after a kind and key.
create or replace function os.memory_recall(run pg_catalog.uuid, wanted_kind pg_catalog.text,
  wanted_key pg_catalog.text, after pg_catalog.text) returns table (
  kind pg_catalog.text, key pg_catalog.text, version pg_catalog.int4, front pg_catalog.bool,
  headline pg_catalog.text, body pg_catalog.text, origin pg_catalog.text, accepted_at pg_catalog.timestamptz)
  language plpgsql security definer set search_path = pg_catalog, pg_temp
as $door$
declare
  service pg_catalog.uuid;
  opener  pg_catalog.uuid;
  parent  pg_catalog.uuid;
  child   pg_catalog.uuid;
  company pg_catalog.uuid;
  client  pg_catalog.uuid;
  exact_name pg_catalog.bool := memory_recall.wanted_key is not null;
  after_kind pg_catalog.text;
  after_key  pg_catalog.text;
  item pg_catalog.record;
  opened pg_catalog.uuid;
  handed pg_catalog.int4 := 0;
  used pg_catalog.int4 := 0;
begin
  if memory_recall.run is null or (exact_name and
     (memory_recall.wanted_kind is null or memory_recall.after is not null or
      pg_catalog.char_length(memory_recall.wanted_key) not between 1 and 64 or
      memory_recall.wanted_key collate pg_catalog."C" !~ '^[a-z0-9]+(-[a-z0-9]+)*$')) then
    raise exception 'os.memory_recall: give a run and either an exact name or a list request'
      using errcode = 'invalid_parameter_value';
  end if;
  if memory_recall.wanted_kind is not null and not exists (
    select 1 from os.memory_kinds k where k.slug = memory_recall.wanted_kind
  ) then
    raise exception 'os.memory_recall: choose a known kind' using errcode = 'invalid_parameter_value';
  end if;
  if memory_recall.after is not null then
    after_kind := pg_catalog.split_part(memory_recall.after, '/', 1);
    after_key := pg_catalog.split_part(memory_recall.after, '/', 2);
    if memory_recall.after <> after_kind || '/' || after_key or
       (memory_recall.wanted_kind is not null and after_kind <> memory_recall.wanted_kind) or
       pg_catalog.char_length(after_key) not between 1 and 64 or
       after_key collate pg_catalog."C" !~ '^[a-z0-9]+(-[a-z0-9]+)*$' or
       not exists (select 1 from os.memory_kinds k where k.slug = after_kind) then
      raise exception 'os.memory_recall: give the last kind and key separated by one slash'
        using errcode = 'invalid_parameter_value';
    end if;
  end if;
  if pg_catalog.current_setting('transaction_isolation') <> 'read committed' then
    raise exception 'os.memory_recall: law.read_committed: use a read committed transaction' using errcode = 'OS001';
  end if;
  service := os.fn_actor();
  if service is null then
    raise exception 'os.memory_recall: the session has no principal' using errcode = 'insufficient_privilege';
  end if;

  -- Reject another service before waiting. A cancellation must meet this
  -- reading at the job row, even when the answer will be an empty list.
  select r.job_id, r.opened_by into parent, opener from os.runs r where r.id = memory_recall.run;
  if not found then
    raise exception 'os.memory_recall: the run has no row' using errcode = 'invalid_parameter_value';
  end if;
  if opener <> service then
    raise exception 'os.memory_recall: run.not_yours: another service opened this run' using errcode = 'OS001';
  end if;
  perform j.id from os.jobs j where j.id = parent for no key update;
  begin
    select a.part into strict child from os.fn_run_may_act(memory_recall.run) a;
  exception when sqlstate 'OS001' or invalid_parameter_value or insufficient_privilege then
    raise exception using errcode = sqlstate,
      message = pg_catalog.replace(sqlerrm, 'os.fn_run_may_act:', 'os.memory_recall:');
  end;
  select j.company_id, j.client_id into strict company, client from os.jobs j where j.id = parent;

  -- Sort only the names and their references. Fetch words by the exact proposal
  -- selected at that instant. An acceptance between rows cannot change its words.
  for item in
    select f.proposal, f.kind, f.key, f.version, f.front
      from os.fn_memory_in_force(company, client, case when exact_name then memory_recall.wanted_kind end,
                                 memory_recall.wanted_key) f
     where (memory_recall.wanted_kind is null or f.kind = memory_recall.wanted_kind)
       and (after_kind is null or (f.kind collate pg_catalog."C", f.key collate pg_catalog."C") > (after_kind, after_key))
     order by f.kind collate pg_catalog."C", f.key collate pg_catalog."C" limit 50
  loop
    memory_recall.kind := item.kind;
    memory_recall.key := item.key;
    memory_recall.version := item.version;
    memory_recall.front := item.front;
    select p.headline, case when exact_name then p.body end, p.origin, d.decided_at
      into strict memory_recall.headline, memory_recall.body, memory_recall.origin, memory_recall.accepted_at
      from os.memory_proposals p join os.memory_decisions d on d.proposal_id = p.id
     where p.id = item.proposal;
    if exact_name then
      opened := item.proposal;
    end if;
    handed := handed + 1;
    used := used + pg_catalog.char_length(memory_recall.headline) + coalesce(pg_catalog.char_length(memory_recall.body), 0);
    return next;
  end loop;

  if exact_name and handed = 0 then
    raise exception 'os.memory_recall: memory.no_such_entry: no entry is in force under this name' using errcode = 'OS001';
  end if;
  insert into os.memory_reads (job_id, part_id, run_id, what, proposal_id, entries, characters, read_at)
  values (parent, child, memory_recall.run, case when exact_name then 'entry' else 'list' end,
          opened, handed, used, pg_catalog.clock_timestamp());
end
$door$;
revoke all on function os.memory_recall(pg_catalog.uuid, pg_catalog.text, pg_catalog.text, pg_catalog.text) from public;
grant execute on function os.memory_recall(pg_catalog.uuid, pg_catalog.text, pg_catalog.text, pg_catalog.text) to os_engine;
comment on function os.memory_recall(pg_catalog.uuid, pg_catalog.text, pg_catalog.text, pg_catalog.text) is 'door: answer a current run with one entry or a page of headlines and count the characters returned';

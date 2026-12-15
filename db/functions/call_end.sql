-- A late report of tool use says nothing about who holds the part now. Lock only the call
-- and read it again after the wait, so a second report can succeed only if the first rolled back.
create or replace function os.call_end(call pg_catalog.uuid, outcome pg_catalog.text, failure pg_catalog.text) returns pg_catalog.void
  language plpgsql security definer set search_path = pg_catalog, pg_temp
as $door$
declare
  service pg_catalog.uuid;
  holder  pg_catalog.uuid;
  parent  pg_catalog.uuid;
  over_already pg_catalog.bool;
begin
  if call_end.call is null or call_end.outcome is null or call_end.outcome not in ('done', 'refused', 'failed') then
    raise exception 'os.call_end: name a call and a valid outcome' using errcode = 'invalid_parameter_value';
  end if;
  if (call_end.outcome <> 'done') <> (call_end.failure is not null) or
     call_end.failure collate pg_catalog."C" !~ '^[a-z][a-z0-9_]*$' or pg_catalog.length(call_end.failure) > 64 then
    raise exception 'os.call_end: give a failure code only and always for an unsuccessful call'
      using errcode = 'invalid_parameter_value';
  end if;
  if pg_catalog.current_setting('transaction_isolation') <> 'read committed' then
    raise exception 'os.call_end: law.read_committed: use a read committed transaction' using errcode = 'OS001';
  end if;
  service := os.fn_actor();
  if service is null then
    raise exception 'os.call_end: the session has no principal' using errcode = 'insufficient_privilege';
  end if;

  perform c.id from os.tool_calls c where c.id = call_end.call for no key update;
  if not found then
    raise exception 'os.call_end: the call has no row' using errcode = 'invalid_parameter_value';
  end if;
  select r.opened_by, r.job_id, c.ended_at is not null into holder, parent, over_already
    from os.tool_calls c join os.runs r on r.id = c.run_id where c.id = call_end.call;
  if holder <> service then
    raise exception 'os.call_end: run.not_yours: another service opened this run' using errcode = 'OS001';
  end if;
  if over_already then
    raise exception 'os.call_end: run.call_over: this call has ended' using errcode = 'OS001';
  end if;

  update os.tool_calls c
     set ended_at = pg_catalog.clock_timestamp(), outcome = call_end.outcome, failure = call_end.failure
   where c.id = call_end.call;
  perform os.fn_look('os:job:' || parent::pg_catalog.text);
end
$door$;
revoke all on function os.call_end(pg_catalog.uuid, pg_catalog.text, pg_catalog.text) from public;
grant execute on function os.call_end(pg_catalog.uuid, pg_catalog.text, pg_catalog.text) to os_engine;
comment on function os.call_end(pg_catalog.uuid, pg_catalog.text, pg_catalog.text) is 'door: record the end of a tool call even after its run ends';

-- An answer can arrive after the run is over. Keep its spend exactly once, including a
-- failed call's. Only the attempt needs a lock, for its run and the service are fixed.
create or replace function os.attempt_end(attempt pg_catalog.uuid, outcome pg_catalog.text, failure pg_catalog.text,
  input_tokens pg_catalog.int8, output_tokens pg_catalog.int8, cache_read_tokens pg_catalog.int8,
  cache_write_tokens pg_catalog.int8, cost pg_catalog.numeric, currency pg_catalog.text) returns pg_catalog.void
  language plpgsql security definer set search_path = pg_catalog, pg_temp
as $door$
declare
  service pg_catalog.uuid;
  holder  pg_catalog.uuid;
  parent  pg_catalog.uuid;
  over_already pg_catalog.bool;
begin
  if attempt is null or attempt_end.outcome is null or attempt_end.outcome not in ('answered', 'failed') then
    raise exception 'os.attempt_end: name an attempt and a valid outcome' using errcode = 'invalid_parameter_value';
  end if;
  if (attempt_end.outcome = 'failed') <> (attempt_end.failure is not null) or
     attempt_end.failure collate pg_catalog."C" !~ '^[a-z][a-z0-9_]*$' or pg_catalog.length(attempt_end.failure) > 64 then
    raise exception 'os.attempt_end: give a failure code only and always for an unsuccessful call'
      using errcode = 'invalid_parameter_value';
  end if;
  if attempt_end.input_tokens < 0 or attempt_end.output_tokens < 0 or
     attempt_end.cache_read_tokens < 0 or attempt_end.cache_write_tokens < 0 then
    raise exception 'os.attempt_end: a token count cannot be negative' using errcode = 'invalid_parameter_value';
  end if;
  if (attempt_end.cost is null) <> (attempt_end.currency is null) or
     attempt_end.cost <= 0 or attempt_end.cost >= 'Infinity'::pg_catalog.numeric or
     attempt_end.currency collate pg_catalog."C" !~ '^[A-Z]{3}$' then
    raise exception 'os.attempt_end: give a positive finite cost with its three-letter currency or neither'
      using errcode = 'invalid_parameter_value';
  end if;
  if pg_catalog.current_setting('transaction_isolation') <> 'read committed' then
    raise exception 'os.attempt_end: law.read_committed: use a read committed transaction' using errcode = 'OS001';
  end if;
  service := os.fn_actor();
  if service is null then
    raise exception 'os.attempt_end: the session has no principal' using errcode = 'insufficient_privilege';
  end if;

  perform a.id from os.run_attempts a where a.id = attempt for no key update;
  if not found then
    raise exception 'os.attempt_end: the attempt has no row' using errcode = 'invalid_parameter_value';
  end if;
  select r.opened_by, r.job_id, a.ended_at is not null into holder, parent, over_already
    from os.run_attempts a join os.runs r on r.id = a.run_id where a.id = attempt;
  if holder <> service then
    raise exception 'os.attempt_end: run.not_yours: another service opened this run' using errcode = 'OS001';
  end if;
  if over_already then
    raise exception 'os.attempt_end: run.attempt_over: this attempt has ended' using errcode = 'OS001';
  end if;

  update os.run_attempts a
     set ended_at = pg_catalog.clock_timestamp(), outcome = attempt_end.outcome, failure = attempt_end.failure,
         input_tokens = attempt_end.input_tokens, output_tokens = attempt_end.output_tokens,
         cache_read_tokens = attempt_end.cache_read_tokens, cache_write_tokens = attempt_end.cache_write_tokens,
         cost = attempt_end.cost, currency = attempt_end.currency
   where a.id = attempt;
  perform os.fn_look('os:job:' || parent::pg_catalog.text);
end
$door$;
revoke all on function os.attempt_end(pg_catalog.uuid, pg_catalog.text, pg_catalog.text, pg_catalog.int8, pg_catalog.int8, pg_catalog.int8, pg_catalog.int8, pg_catalog.numeric, pg_catalog.text) from public;
grant execute on function os.attempt_end(pg_catalog.uuid, pg_catalog.text, pg_catalog.text, pg_catalog.int8, pg_catalog.int8, pg_catalog.int8, pg_catalog.int8, pg_catalog.numeric, pg_catalog.text) to os_engine;
comment on function os.attempt_end(pg_catalog.uuid, pg_catalog.text, pg_catalog.text, pg_catalog.int8, pg_catalog.int8, pg_catalog.int8, pg_catalog.int8, pg_catalog.numeric, pg_catalog.text) is 'door: record the answer and spend of a model call, even after its run ends';

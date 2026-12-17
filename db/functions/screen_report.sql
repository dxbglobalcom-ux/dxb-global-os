-- A worker may find nothing or ask. Keep one report per run and leave
-- the part to its worker even while the job waits for the CEO.
create or replace function os.screen_report(run pg_catalog.uuid, answer pg_catalog.text, ruling_at pg_catalog.int8,
  ruling pg_catalog.text, about pg_catalog.text) returns pg_catalog.text
  language plpgsql security definer set search_path = pg_catalog, pg_temp
as $door$
declare
  controls constant pg_catalog.text := E'[\\u0001-\\u001f\\u007f-\\u009f\\u2028\\u2029\\U000e0000-\\U000e007f]';
  edges    constant pg_catalog.text := E'[\\u0020\\u00a0\\u00ad\\u061c\\u1680\\u180e\\u2000-\\u200f\\u202a-\\u202f\\u205f-\\u206f\\u3000\\ufeff]';
  service pg_catalog.uuid;
  opener  pg_catalog.uuid;
  parent  pg_catalog.uuid;
  child   pg_catalog.uuid;
  acting  pg_catalog.uuid;
  company pg_catalog.uuid;
  client  pg_catalog.uuid;
  result pg_catalog.text;
  earlier pg_catalog.record;
  latest pg_catalog.int8;
  reaches pg_catalog.bool;
  named pg_catalog.uuid;
begin
  if screen_report.run is null or screen_report.ruling_at is null or screen_report.answer is null or
     screen_report.answer not in ('clear', 'doubt') or
     (screen_report.answer = 'clear' and screen_report.ruling is not null) or
     (screen_report.answer = 'doubt') <> (screen_report.about is not null) or
     (screen_report.about is not null and (pg_catalog.char_length(screen_report.about) not between 1 and 300 or
       screen_report.about collate pg_catalog."C" ~ controls or
       (pg_catalog.left(screen_report.about, 1) || pg_catalog.right(screen_report.about, 1)) collate pg_catalog."C" ~ edges)) then
    raise exception 'os.screen_report: name a run and reading and give one line only for a doubt'
      using errcode = 'invalid_parameter_value';
  end if;
  if pg_catalog.current_setting('transaction_isolation') <> 'read committed' then
    raise exception 'os.screen_report: law.read_committed: use a read committed transaction' using errcode = 'OS001';
  end if;
  service := os.fn_actor();
  if service is null then
    raise exception 'os.screen_report: the session has no principal' using errcode = 'insufficient_privilege';
  end if;

  -- Only these two facts are fixed before the waits. A foreign run never holds the job.
  select r.job_id, r.opened_by into parent, opener from os.runs r where r.id = screen_report.run;
  if not found then
    raise exception 'os.screen_report: the run has no row' using errcode = 'invalid_parameter_value';
  end if;
  if opener <> service then
    raise exception 'os.screen_report: run.not_yours: another service opened this run' using errcode = 'OS001';
  end if;
  perform j.id from os.jobs j where j.id = parent for no key update;
  begin
    select a.part, a.actor into strict child, acting from os.fn_run_may_act(screen_report.run) a;
  exception when sqlstate 'OS001' or invalid_parameter_value or insufficient_privilege then
    raise exception using errcode = sqlstate,
      message = pg_catalog.replace(sqlerrm, 'os.fn_run_may_act:', 'os.screen_report:');
  end;

  if not exists (select 1 from os.parts p where p.id = child and p.rule = 'halal.screen') then
    raise exception 'os.screen_report: screen.other_part: only the screening part may act here' using errcode = 'OS001';
  end if;
  select j.company_id, j.client_id into strict company, client from os.jobs j where j.id = parent;

  -- A lost reply can be recovered even if the rulings have since changed.
  result := case screen_report.answer when 'clear' then 'passed' else 'asked' end;
  select s.answer, s.ruling_at, s.about, r.key into earlier
    from os.screenings s left join os.screening_rulings l on l.screening_id = s.id
    left join os.rulings r on r.id = l.ruling_id where s.run_id = screen_report.run;
  if found then
    if earlier.answer = result and earlier.ruling_at = screen_report.ruling_at and
       earlier.about is not distinct from screen_report.about and earlier.key is not distinct from screen_report.ruling then
      return result;
    end if;
    raise exception 'os.screen_report: screen.reported: this run gave another report' using errcode = 'OS001';
  end if;
  if os.fn_looks_secret(screen_report.about) then
    raise exception 'os.screen_report: screen.looks_secret: change the question' using errcode = 'OS001';
  end if;

  -- Resolve the key and check the number against the very same snapshot.
  with live as (
    select r.id, r.key from os.fn_rulings_in_force() r
     where r.reach in ('all', case when client is null then 'own' else 'client' end)
  )
  select exists (select 1 from live), (select pg_catalog.max(v.number) from os.rulings v),
         (select l.id from live l where l.key = screen_report.ruling)
    into reaches, latest, named;
  if not reaches then
    raise exception 'os.screen_report: screen.no_rulings: no ruling reaches this job' using errcode = 'OS001';
  end if;
  if latest <> screen_report.ruling_at then
    raise exception 'os.screen_report: screen.rulings_moved: read the rulings again' using errcode = 'OS001';
  end if;
  if screen_report.ruling is not null and named is null then
    raise exception 'os.screen_report: screen.no_such_ruling: name a ruling that reaches this job' using errcode = 'OS001';
  end if;
  if result = 'asked' and exists (
    select 1 from os.screenings s join os.screening_answers a on a.screening_id = s.id
      left join os.screening_rulings l on l.screening_id = s.id
     where s.job_id = parent and s.about = screen_report.about and a.allowed
       and l.ruling_id is not distinct from named
  ) then
    raise exception 'os.screen_report: screen.answered_already: the CEO has allowed this question' using errcode = 'OS001';
  end if;

  perform os.fn_screen_keep('part', result, latest, company, client, parent, child, screen_report.run,
    null, null, null, null, null, screen_report.about, acting, pg_catalog.array_remove(array[named], null), null);
  if result = 'asked' then
    perform os.job_transition(parent, 'waiting', acting, 'ruling', screen_report.run);
  end if;
  return result;
end
$door$;
revoke all on function os.screen_report(pg_catalog.uuid, pg_catalog.text, pg_catalog.int8, pg_catalog.text, pg_catalog.text) from public;
grant execute on function os.screen_report(pg_catalog.uuid, pg_catalog.text, pg_catalog.int8, pg_catalog.text, pg_catalog.text) to os_engine;
comment on function os.screen_report(pg_catalog.uuid, pg_catalog.text, pg_catalog.int8, pg_catalog.text, pg_catalog.text) is 'door: record a screening report and pause the job on a doubt';

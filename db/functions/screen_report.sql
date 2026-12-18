-- A refusal needs both the worker's quotation and a mark of the
-- ruling he names in that quotation. Keep the evidence on a question too.
create or replace function os.screen_report(run pg_catalog.uuid, answer pg_catalog.text, ruling_at pg_catalog.int8,
  ruling pg_catalog.text, about pg_catalog.text, quote pg_catalog.text,
  artifact pg_catalog.int4 default null, contents pg_catalog.bytea[] default null) returns pg_catalog.text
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
  own_work pg_catalog.bool;
  earlier pg_catalog.record;
  texts pg_catalog.text[];
  subject_name pg_catalog.text;
  manifest pg_catalog.text;
  bound pg_catalog.int8;
  checked pg_catalog.record;
  needs_review pg_catalog.bool := false;
  reading pg_catalog.record;
  quotation pg_catalog.text;
  folded pg_catalog.text;
  letters pg_catalog.text;
  original pg_catalog.text;
  form pg_catalog.text;
  stretch pg_catalog.text;
  allowed_before pg_catalog.bool;
  answered pg_catalog.bool;
  result pg_catalog.text;
  made pg_catalog.uuid;
  linked pg_catalog.int8;
  payload pg_catalog.jsonb;
begin
  if screen_report.run is null or screen_report.ruling_at is null or screen_report.answer is null or
     screen_report.answer not in ('clear', 'doubt', 'refuse') or
     (screen_report.answer = 'clear' and screen_report.ruling is not null) or
     (screen_report.answer <> 'clear' and screen_report.about is null) or
     (screen_report.answer = 'refuse' and screen_report.ruling is null) or
     (screen_report.answer = 'refuse') <> (screen_report.quote is not null) or
     (screen_report.about is not null and (pg_catalog.char_length(screen_report.about) not between 1 and 300 or
       screen_report.about collate pg_catalog."C" ~ controls or
       (pg_catalog.left(screen_report.about, 1) || pg_catalog.right(screen_report.about, 1)) collate pg_catalog."C" ~ edges or
       os.fn_screen_form(screen_report.about) = '')) or
     (screen_report.quote is not null and (pg_catalog.char_length(screen_report.quote) not between 1 and 1000 or
       screen_report.quote collate pg_catalog."C" ~ E'[\\U000e0000-\\U000e007f]' or
       screen_report.quote collate pg_catalog."C" !~ E'[^\\u0001-\\u001f\\u007f-\\u009f\\u2028\\u2029\\u0020\\u00a0\\u00ad\\u061c\\u1680\\u180e\\u2000-\\u200f\\u202a-\\u202f\\u205f-\\u206f\\u3000\\ufeff]')) then
    raise exception 'os.screen_report: give the reading and the line, ruling and quotation appropriate to the report'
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

  -- Only a reading part determines which subject can be supplied.
  select case p.rule when 'halal.screen' then 'order' when 'delivery.screen' then 'delivery' end
    into strict subject_name from os.parts p join os.runs r on r.part_id = p.id where r.id = screen_report.run;
  if (subject_name = 'delivery') <> (screen_report.artifact is not null) or
     (screen_report.artifact is null) <> (screen_report.contents is null) or screen_report.artifact < 1 then
    raise exception 'os.screen_report: give a version and its bytes only for a delivery' using errcode = '22023';
  end if;
  if exists (select from os.delivery_faults f where f.run_id = screen_report.run) then
    raise exception 'os.screen_report: screen.reported: this reading failed' using errcode = 'OS001';
  end if;

  -- Recover a lost reply before testing whether this run can still act.
  -- A quotation distinguishes a proposed refusal from a doubt.
  select s.answer, s.ruling_at, s.about, s.quote, r.key, s.subject, s.artifact,
         case when s.answer = 'passed' then 'clear' when s.quote is not null then 'refuse' else 'doubt' end as said
    into earlier
    from os.screenings s left join os.screening_rulings l on l.screening_id = s.id and l.named
    left join os.rulings r on r.id = l.ruling_id where s.run_id = screen_report.run;
  if found then
    if earlier.subject = subject_name and earlier.artifact is not distinct from screen_report.artifact and
       earlier.said = screen_report.answer and earlier.ruling_at = screen_report.ruling_at and
       earlier.about is not distinct from screen_report.about and earlier.quote is not distinct from screen_report.quote and
       earlier.key is not distinct from screen_report.ruling then
      if subject_name = 'delivery' then
        perform os.fn_content_files(parent, screen_report.artifact, screen_report.contents, 'screen_report');
      end if;
      return earlier.answer;
    end if;
    raise exception 'os.screen_report: screen.reported: this run gave another report' using errcode = 'OS001';
  end if;

  begin
    select a.part, a.actor into strict child, acting from os.fn_run_may_act(screen_report.run) a;
  exception when sqlstate 'OS001' or invalid_parameter_value or insufficient_privilege then
    raise exception using errcode = sqlstate,
      message = pg_catalog.replace(sqlerrm, 'os.fn_run_may_act:', 'os.screen_report:');
  end;

  if subject_name is null then
    raise exception 'os.screen_report: screen.other_part: only the screening part may act here' using errcode = 'OS001';
  end if;
  if os.fn_looks_secret(screen_report.about) or
     (subject_name = 'delivery' and os.fn_looks_secret(screen_report.quote)) then
    raise exception 'os.screen_report: screen.looks_secret: change the line' using errcode = 'OS001';
  end if;

  select j.own into strict own_work from os.jobs j where j.id = parent;
  if subject_name = 'delivery' then
    manifest := os.fn_content_version(screen_report.run, screen_report.artifact, 'screen_report');
    select b.ruling_at into bound from os.delivery_reads b where b.run_id = screen_report.run;
    if not found then
      raise exception 'os.screen_report: screen.not_read: first read this delivery' using errcode = 'OS001';
    end if;
    if bound <> screen_report.ruling_at then
      raise exception 'os.screen_report: screen.rulings_moved: use the bound revision' using errcode = 'OS001';
    end if;
    checked := os.fn_content_files(parent, screen_report.artifact, screen_report.contents, 'screen_report');
    texts := checked.texts;
    needs_review := checked.needs_review;
  else
    texts := array(select t.words from os.fn_order_texts(parent) t);
  end if;

  if screen_report.answer = 'refuse' then
    -- Keep both outer blanks. A quotation cannot straddle two fields
    -- or cut a word short. Only capital I admits either small letter.
    -- Judge the term over the source letters at the first place: a
    -- capital I of the worker's could meet two that never meet.
    quotation := os.fn_screen_form(screen_report.quote);
    if quotation <> '' then
      folded := pg_catalog.translate(quotation, 'Iı', 'ii');
      letters := pg_catalog.replace(pg_catalog.replace(pg_catalog.replace(pg_catalog.replace(
        quotation, 'I', '#'), 'i', '[iI]'), 'ı', '[ıI]'), '#', '[Iiı]');
      foreach original in array texts loop
        form := os.fn_screen_form(original);
        continue when pg_catalog.strpos(pg_catalog.translate(form, 'Iı', 'ii'), folded) = 0;
        stretch := pg_catalog.substring(form collate pg_catalog."C", letters);
        exit when stretch is not null;
      end loop;
    end if;
  end if;

  -- One snapshot for the number, both sets of marks and the named
  -- version. The quote can hold a different term than the first mark.
  if pg_catalog.cardinality(texts) = 0 then
    -- A bundle without readable fields can justify a question only.
    select pg_catalog.count(*) > 0 as reaches, (select pg_catalog.max(v.number) from os.rulings v) as ruling_at,
           '{}'::pg_catalog.uuid[] as rulings, '{}'::pg_catalog.int4[] as terms,
           (pg_catalog.array_agg(r.id) filter (where r.key = screen_report.ruling))[1] as named_id,
           false as refuses, false as marked_in_quote
      into strict reading from os.fn_rulings_in_force() r
     where r.reach in ('all', case when own_work then 'own' else 'client' end);
  else
    select m.*, r.id as named_id, r.refuses,
           case when stretch is not null then
             (select r.id = any(q.rulings) from os.fn_screen(array[stretch], own_work) q)
           end as marked_in_quote
      into strict reading
      from os.fn_screen(texts, own_work) m
      left join os.fn_rulings_in_force() r on r.key = screen_report.ruling
       and r.reach in ('all', case when own_work then 'own' else 'client' end);
  end if;
  if not reading.reaches then
    raise exception 'os.screen_report: screen.no_rulings: no ruling reaches this job' using errcode = 'OS001';
  end if;
  if reading.ruling_at <> screen_report.ruling_at then
    raise exception 'os.screen_report: screen.rulings_moved: read the rulings again' using errcode = 'OS001';
  end if;
  if screen_report.ruling is not null and reading.named_id is null then
    raise exception 'os.screen_report: screen.no_such_ruling: name a ruling that reaches this job' using errcode = 'OS001';
  end if;
  if subject_name = 'delivery' and exists (
    select from os.screenings s left join os.screening_answers a on a.screening_id = s.id
     where s.subject = 'delivery' and s.job_id = parent and s.artifact = screen_report.artifact
       and s.ruling_at = reading.ruling_at and (s.answer = 'refused' or not a.allowed)
  ) then
    raise exception 'os.screen_report: screen.barred: this delivery was refused under these rulings' using errcode = 'OS001';
  end if;
  if screen_report.answer = 'clear' and needs_review then
    raise exception 'os.screen_report: screen.doubt_required: explain what needs inspection' using errcode = 'OS001';
  end if;
  if screen_report.answer = 'clear' and screen_report.about is null and pg_catalog.cardinality(reading.rulings) > 0 then
    raise exception 'os.screen_report: screen.say_why: explain why the marked work is clear' using errcode = 'OS001';
  end if;

  if screen_report.answer = 'refuse' and stretch is null then
    if subject_name = 'delivery' then
      raise exception 'os.screen_report: screen.not_in_delivery: quote one readable file' using errcode = 'OS001';
    end if;
    raise exception 'os.screen_report: screen.not_in_order: quote one order text from one blank or sign to the next' using errcode = 'OS001';
  end if;

  result := 'passed';
  if screen_report.answer <> 'clear' then
    if subject_name = 'order' then
      -- An allowance settles this question and protects the order
      -- against a later refusal, even under another ruling.
      select pg_catalog.count(*) > 0,
             pg_catalog.bool_or(l.ruling_id is not distinct from reading.named_id and
               (screen_report.answer = 'refuse' or s.about = screen_report.about))
        into allowed_before, answered
        from os.screenings s join os.screening_answers a on a.screening_id = s.id
        left join os.screening_rulings l on l.screening_id = s.id and l.named
       where s.job_id = parent and s.subject = 'order' and a.allowed;
      if answered then
        raise exception 'os.screen_report: screen.answered_already: the CEO has allowed this question' using errcode = 'OS001';
      end if;
    end if;
    result := 'asked';
    -- The kept link of a refusal carries its mark from the whole subject.
    if screen_report.answer = 'refuse' and reading.refuses and reading.marked_in_quote and
       reading.named_id = any(reading.rulings) and
       (subject_name = 'delivery' or (not allowed_before and not exists (
         select 1 from os.runs x where x.job_id = parent and x.part_id <> child
       ))) then
      result := 'refused';
    end if;
  end if;

  made := pg_catalog.gen_random_uuid();
  insert into os.screenings (id, answer, ruling_at, job_id, part_id, run_id, about, quote, screened_by, screened_at,
                             subject, artifact, manifest_hash)
  values (made, result, reading.ruling_at, parent, child, screen_report.run, screen_report.about,
          screen_report.quote, acting, pg_catalog.clock_timestamp(), subject_name, screen_report.artifact, manifest);
  insert into os.screening_rulings (screening_id, ruling_id, answer, named, term)
  select made, m.id, result, m.id is not distinct from reading.named_id, m.num
    from rows from (pg_catalog.unnest(reading.rulings), pg_catalog.unnest(reading.terms)) m(id, num)
  union all
  select made, reading.named_id, result, true, null
   where reading.named_id is not null and reading.named_id <> all(reading.rulings);
  get diagnostics linked = row_count;

  if result = 'passed' then
    perform os.fn_look('os:job:' || parent::pg_catalog.text);
  else
    payload := pg_catalog.jsonb_build_object('screening', made, 'rulings', linked);
    if result = 'asked' then
      perform os.fn_event('screen.asked', acting, null, null, null, child, screen_report.run, payload, true);
      perform os.job_transition(parent, 'waiting', acting, 'ruling', screen_report.run);
    else
      perform os.fn_event('screen.refused', acting, null, null, null, child, screen_report.run, payload, false);
      if subject_name = 'order' then
        perform os.job_transition(parent, 'cancelled', acting, null, screen_report.run);
      end if;
    end if;
  end if;
  return result;
end
$door$;
revoke all on function os.screen_report(pg_catalog.uuid, pg_catalog.text, pg_catalog.int8, pg_catalog.text, pg_catalog.text, pg_catalog.text, pg_catalog.int4, pg_catalog.bytea[]) from public;
grant execute on function os.screen_report(pg_catalog.uuid, pg_catalog.text, pg_catalog.int8, pg_catalog.text, pg_catalog.text, pg_catalog.text, pg_catalog.int4, pg_catalog.bytea[]) to os_engine;
comment on function os.screen_report(pg_catalog.uuid, pg_catalog.text, pg_catalog.int8, pg_catalog.text, pg_catalog.text, pg_catalog.text, pg_catalog.int4, pg_catalog.bytea[]) is 'door: record an order or delivery report and cancel only a refused order';

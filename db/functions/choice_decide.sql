-- A newer version cannot change what was put before him.
-- Only the offered numbers of this question can be picked.
create or replace function os.choice_decide(ask pg_catalog.uuid, picked pg_catalog.int4,
  words pg_catalog.text) returns pg_catalog.text
  language plpgsql security definer set search_path = pg_catalog, pg_temp
as $door$
declare
  acting pg_catalog.uuid;
  question pg_catalog.record;
  original pg_catalog.record;
  job_status pg_catalog.text;
  pinned pg_catalog.uuid;
  result pg_catalog.text;
  payload pg_catalog.jsonb;
  lacking pg_catalog.int8 := 0;
begin
  select case when os.fn_is_ceo() then os.fn_actor() end into acting;
  if acting is null then
    raise exception 'os.choice_decide: only the CEO may answer' using errcode = 'insufficient_privilege';
  end if;
  if choice_decide.ask is null or (choice_decide.picked is not null and choice_decide.picked < 1) or
     (choice_decide.picked is null and choice_decide.words is null) or
     (choice_decide.words is not null and (pg_catalog.char_length(choice_decide.words) not between 1 and 1000 or
       choice_decide.words collate pg_catalog."C" ~ E'[\\U000e0000-\\U000e007f]' or
       choice_decide.words collate pg_catalog."C" !~ E'[^\\u0001-\\u001f\\u007f-\\u009f\\u2028\\u2029\\u0020\\u00a0\\u00ad\\u061c\\u1680\\u180e\\u2000-\\u200f\\u202a-\\u202f\\u205f-\\u206f\\u3000\\ufeff]')) then
    raise exception 'os.choice_decide: name a question and pick a version or say why none'
      using errcode = 'invalid_parameter_value';
  end if;
  if pg_catalog.current_setting('transaction_isolation') <> 'read committed' then
    raise exception 'os.choice_decide: law.read_committed: use a read committed transaction' using errcode = 'OS001';
  end if;
  if os.fn_looks_secret(choice_decide.words) then
    raise exception 'os.choice_decide: choice.looks_secret: change the answer' using errcode = 'OS001';
  end if;

  select q.id, q.job_id into question from os.asks q
   where q.id = choice_decide.ask and q.kind = 'choice' for no key update;
  if not found then
    raise exception 'os.choice_decide: name a choice question' using errcode = 'invalid_parameter_value';
  end if;
  perform j.id from os.jobs j where j.id = question.job_id for no key update;
  perform p.id from os.principals p where p.id = acting for key share;
  if not found then
    raise exception 'os.choice_decide: the principal is absent' using errcode = 'insufficient_privilege';
  end if;
  -- The sign-in could have changed while we waited. Take a fresh snapshot.
  perform 1 where os.fn_is_ceo() and os.fn_actor() = acting;
  if not found then
    raise exception 'os.choice_decide: the same CEO must still be signed in' using errcode = 'insufficient_privilege';
  end if;

  result := case when choice_decide.picked is null then 'none' else 'picked' end;
  select c.picked, c.words into original from os.choices c where c.ask_id = question.id;
  if found then
    if original.picked is not distinct from choice_decide.picked and
       original.words is not distinct from choice_decide.words then
      return result;
    end if;
    raise exception 'os.choice_decide: choice.decided: another answer already stands' using errcode = 'OS001';
  end if;
  select j.status, j.book_id into strict job_status, pinned from os.jobs j where j.id = question.job_id;
  if job_status in ('delivered', 'closed', 'cancelled', 'failed') then
    raise exception 'os.choice_decide: choice.job_ended: the job has ended' using errcode = 'OS001';
  end if;
  if choice_decide.picked is not null and not exists (
    select 1 from os.ask_versions v where v.ask_id = question.id and v.artifact = choice_decide.picked
  ) then
    raise exception 'os.choice_decide: choice.not_offered: pick a version in this question' using errcode = 'OS001';
  end if;

  insert into os.choices (ask_id, kind, picked, words, decided_by, decided_at)
  values (question.id, 'choice', choice_decide.picked, choice_decide.words, acting, pg_catalog.clock_timestamp());
  payload := pg_catalog.jsonb_build_object('ask', question.id, 'picked', choice_decide.picked);
  if pinned is not null then
    select pg_catalog.count(*) into lacking from os.fn_needs_unmet(pinned);
    if lacking > 0 then
      payload := payload || pg_catalog.jsonb_build_object('lacking', lacking);
    end if;
  end if;
  perform os.fn_event('choice.answered', acting, null, null, question.job_id, null, null, payload, lacking > 0);
  perform os.fn_answers_write(question.job_id, acting);
  notify os_wake;
  return result;
end
$door$;
revoke all on function os.choice_decide(pg_catalog.uuid, pg_catalog.int4, pg_catalog.text) from public;
grant execute on function os.choice_decide(pg_catalog.uuid, pg_catalog.int4, pg_catalog.text) to authenticated;
comment on function os.choice_decide(pg_catalog.uuid, pg_catalog.int4, pg_catalog.text) is 'door: pick an offered version or decline the whole choice with a reason';

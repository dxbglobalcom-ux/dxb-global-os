-- Hold the question through the reply. A worker can end its run before
-- or after the decision. Only a refused order ends the job here.
create or replace function os.screen_decide(screening pg_catalog.uuid, allow pg_catalog.bool,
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
    raise exception 'os.screen_decide: only the CEO may answer' using errcode = 'insufficient_privilege';
  end if;
  if screen_decide.screening is null or screen_decide.allow is null or
     (not screen_decide.allow and screen_decide.words is null) or
     (screen_decide.words is not null and (pg_catalog.char_length(screen_decide.words) not between 1 and 1000 or
       screen_decide.words collate pg_catalog."C" ~ E'[\\U000e0000-\\U000e007f]' or
       screen_decide.words collate pg_catalog."C" !~ E'[^\\u0001-\\u001f\\u007f-\\u009f\\u2028\\u2029\\u0020\\u00a0\\u00ad\\u061c\\u1680\\u180e\\u2000-\\u200f\\u202a-\\u202f\\u205f-\\u206f\\u3000\\ufeff]')) then
    raise exception 'os.screen_decide: name a question and give an answer with words for a refusal'
      using errcode = 'invalid_parameter_value';
  end if;
  if pg_catalog.current_setting('transaction_isolation') <> 'read committed' then
    raise exception 'os.screen_decide: law.read_committed: use a read committed transaction' using errcode = 'OS001';
  end if;
  if os.fn_looks_secret(screen_decide.words) then
    raise exception 'os.screen_decide: screen.looks_secret: change the answer' using errcode = 'OS001';
  end if;

  select s.id, s.job_id, s.answer, s.subject into question
    from os.screenings s where s.id = screen_decide.screening for no key update;
  if not found or question.answer <> 'asked' then
    raise exception 'os.screen_decide: name a question' using errcode = 'invalid_parameter_value';
  end if;
  select j.status, j.book_id into strict job_status, pinned from os.jobs j where j.id = question.job_id for no key update;
  if question.subject = 'delivery' then
    perform os.fn_action_lock(question.job_id, null, 'delivery', false);
  else
    perform p.id from os.principals p where p.id = acting for key share;
    if not found then
      raise exception 'os.screen_decide: the principal is absent' using errcode = 'insufficient_privilege';
    end if;
  end if;
  -- The sign-in could have changed while we waited. Take a fresh snapshot.
  perform 1 where os.fn_is_ceo() and os.fn_actor() = acting;
  if not found then
    raise exception 'os.screen_decide: the same CEO must still be signed in' using errcode = 'insufficient_privilege';
  end if;

  -- A replay of the refusal that ended the job still gets its own answer.
  result := case when screen_decide.allow then 'allowed' else 'refused' end;
  select a.allowed, a.words, a.decided_by into original from os.screening_answers a where a.screening_id = question.id;
  if found then
    if original.decided_by = acting and original.allowed = screen_decide.allow and
       original.words is not distinct from screen_decide.words then
      return result;
    end if;
    raise exception 'os.screen_decide: screen.decided: another answer already stands' using errcode = 'OS001';
  end if;
  if job_status in ('delivered', 'closed', 'cancelled', 'failed') then
    raise exception 'os.screen_decide: screen.job_ended: the job has ended' using errcode = 'OS001';
  end if;
  if question.subject = 'delivery' and not exists (
    select from os.jobs j join os.events e on e.id = j.status_event_id
     where j.id = question.job_id and j.status = 'waiting' and j.waits_on = 'ruling'
       and e.payload->>'subject' = 'delivery' and e.payload->>'screening' = question.id::pg_catalog.text
  ) then
    raise exception 'os.screen_decide: screen.not_waiting: this delivery question is not open' using errcode = 'OS001';
  end if;

  insert into os.screening_answers (screening_id, asked, allowed, words, decided_by, decided_at)
  values (question.id, 'asked', screen_decide.allow, screen_decide.words, acting, pg_catalog.clock_timestamp());
  select pg_catalog.jsonb_build_object('screening', question.id, 'rulings', pg_catalog.count(*), 'allowed', screen_decide.allow)
    into payload from os.screening_rulings l where l.screening_id = question.id;
  if (screen_decide.allow or question.subject = 'delivery') and pinned is not null then
    select pg_catalog.count(*) into lacking from os.fn_needs_unmet(pinned);
    if lacking > 0 then
      payload := payload || pg_catalog.jsonb_build_object('lacking', lacking);
    end if;
  end if;
  perform os.fn_event('screen.answered', acting, null, null, question.job_id, null, null, payload, lacking > 0);

  if screen_decide.allow or question.subject = 'delivery' then
    perform os.fn_answers_write(question.job_id, acting);
  else
    perform os.job_transition(question.job_id, 'cancelled', acting, null, null);
  end if;
  if not (os.fn_is_ceo() and os.fn_actor() is not distinct from acting) then
    raise exception 'os.screen_decide: the same CEO must still be signed in' using errcode = 'insufficient_privilege';
  end if;
  notify os_wake;
  return result;
end
$door$;
revoke all on function os.screen_decide(pg_catalog.uuid, pg_catalog.bool, pg_catalog.text) from public;
grant execute on function os.screen_decide(pg_catalog.uuid, pg_catalog.bool, pg_catalog.text) to authenticated;
comment on function os.screen_decide(pg_catalog.uuid, pg_catalog.bool, pg_catalog.text) is 'door: answer one screening question and cancel only a refused order';

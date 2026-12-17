-- Hold the question through the reply. A worker can end its run before
-- or after the decision. Only a refusal ends the job here.
-- Plan the message lookups for the actual source, including the inside
-- road where the index must seek a null source on every call.
create or replace function os.screen_decide(screening pg_catalog.uuid, allow pg_catalog.bool,
  words pg_catalog.text) returns pg_catalog.text
  language plpgsql security definer set search_path = pg_catalog, pg_temp
  set plan_cache_mode = force_custom_plan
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
  previous pg_catalog.int4;
  line pg_catalog.record;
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

  select s.* into question
    from os.screenings s where s.id = screen_decide.screening for no key update;
  if not found or question.answer <> 'asked' then
    raise exception 'os.screen_decide: name a question' using errcode = 'invalid_parameter_value';
  end if;
  if question.job_id is not null then
    select j.status, j.book_id into strict job_status, pinned from os.jobs j where j.id = question.job_id for no key update;
  elsif question.source_id is not null then
    perform s.id from os.message_sources s where s.id = question.source_id for no key update;
  else
    perform p.id from os.principals p where p.is_ceo for no key update;
  end if;
  -- The sign-in could have changed while we waited. Take a fresh snapshot.
  perform 1 where os.fn_is_ceo() and os.fn_actor() = acting;
  if not found then
    raise exception 'os.screen_decide: the same CEO must still be signed in' using errcode = 'insufficient_privilege';
  end if;

  -- A replay of the refusal that ended the job still gets its own answer.
  result := case when screen_decide.allow then 'allowed' else 'refused' end;
  select a.allowed, a.words into original from os.screening_answers a where a.screening_id = question.id;
  if found then
    if original.allowed = screen_decide.allow and original.words is not distinct from screen_decide.words then
      return result;
    end if;
    raise exception 'os.screen_decide: screen.decided: another answer already stands' using errcode = 'OS001';
  end if;
  if job_status in ('delivered', 'closed', 'cancelled', 'failed') then
    raise exception 'os.screen_decide: screen.job_ended: the job has ended' using errcode = 'OS001';
  end if;

  -- A birth consumes the message even for a corrected subject. Before
  -- birth only a later judgement of this very subject displaces the question.
  if question.job_id is null and (exists (
    select 1 from os.job_births b
     where b.came_through = question.came_through and b.source_key = question.source_key
       and (b.source_id = question.source_id or (b.source_id is null and question.source_id is null))
  ) or exists (
    select 1 from os.screenings s
     where s.what = 'brief' and s.came_through = question.came_through and s.source_key = question.source_key
       and (s.source_id = question.source_id or (s.source_id is null and question.source_id is null))
       and s.company_id = question.company_id and s.client_id is not distinct from question.client_id
       and s.digest = question.digest and s.number > question.number
  )) then
    raise exception 'os.screen_decide: screen.overtaken: the question no longer governs this order' using errcode = 'OS001';
  end if;

  insert into os.screening_answers (screening_id, asked, allowed, words, decided_by, decided_at)
  values (question.id, 'asked', screen_decide.allow, screen_decide.words, acting, pg_catalog.clock_timestamp());
  select pg_catalog.jsonb_build_object('screening', question.id, 'rulings', pg_catalog.count(*), 'allowed', screen_decide.allow)
    into payload from os.screening_rulings l where l.screening_id = question.id;
  if screen_decide.allow and pinned is not null then
    select pg_catalog.count(*) into lacking from os.fn_needs_unmet(pinned);
    if lacking > 0 then
      payload := payload || pg_catalog.jsonb_build_object('lacking', lacking);
    end if;
  end if;
  perform os.fn_event('screen.answered', acting, case when question.job_id is null then question.company_id end,
    case when question.job_id is null then question.client_id end, question.job_id, null, null, payload, lacking > 0);

  if question.job_id is not null then
    if screen_decide.allow then
      select pg_catalog.max(e.number) into previous from os.desk_entries e
       where e.job_id = question.job_id and e.kind = 'answer';
      select * into strict line from os.fn_answers(question.job_id);
      perform os.fn_desk_write(question.job_id, null, null, acting, pg_catalog.gen_random_uuid(), 'answer',
        null, line.headline, line.body, previous, false, null, null, null);
    else
      perform os.job_transition(question.job_id, 'cancelled', acting, null, null);
    end if;
  end if;
  notify os_wake;
  return result;
end
$door$;
revoke all on function os.screen_decide(pg_catalog.uuid, pg_catalog.bool, pg_catalog.text) from public;
grant execute on function os.screen_decide(pg_catalog.uuid, pg_catalog.bool, pg_catalog.text) to authenticated;
comment on function os.screen_decide(pg_catalog.uuid, pg_catalog.bool, pg_catalog.text) is 'door: answer one screening question and cancel a refused job';

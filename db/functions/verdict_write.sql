-- Two verdicts may have the same words. Only the request identifies
-- a replay, even after a later verdict or the end of the job.
create or replace function os.verdict_write(request pg_catalog.uuid, job pg_catalog.uuid, artifact pg_catalog.int4,
  level pg_catalog.text, words pg_catalog.text) returns pg_catalog.int8
  language plpgsql security definer set search_path = pg_catalog, pg_temp
as $door$
declare
  acting pg_catalog.uuid;
  original os.verdicts;
  made pg_catalog.int8;
begin
  select case when os.fn_is_ceo() then os.fn_actor() end into acting;
  if acting is null then
    raise exception 'os.verdict_write: only the CEO may give a verdict' using errcode = 'insufficient_privilege';
  end if;
  if verdict_write.request is null or verdict_write.job is null or
     verdict_write.artifact is null or verdict_write.artifact < 1 or
     (verdict_write.level is not null and verdict_write.level not in ('praised', 'accepted', 'refused')) or
     verdict_write.words is null or pg_catalog.char_length(verdict_write.words) not between 1 and 4000 or
     verdict_write.words collate pg_catalog."C" ~ E'[\\U000e0000-\\U000e007f]' or
     verdict_write.words collate pg_catalog."C" !~ E'[^\\u0001-\\u001f\\u007f-\\u009f\\u2028\\u2029\\u0020\\u00a0\\u00ad\\u061c\\u1680\\u180e\\u2000-\\u200f\\u202a-\\u202f\\u205f-\\u206f\\u3000\\ufeff]' then
    raise exception 'os.verdict_write: name a request and version with words and an optional level'
      using errcode = 'invalid_parameter_value';
  end if;
  if pg_catalog.current_setting('transaction_isolation') <> 'read committed' then
    raise exception 'os.verdict_write: law.read_committed: use a read committed transaction' using errcode = 'OS001';
  end if;
  if os.fn_looks_secret(verdict_write.words) then
    raise exception 'os.verdict_write: verdict.looks_secret: change the words' using errcode = 'OS001';
  end if;

  perform j.id from os.jobs j where j.id = verdict_write.job for no key update;
  if not found then
    raise exception 'os.verdict_write: name a job' using errcode = 'invalid_parameter_value';
  end if;
  perform p.id from os.principals p where p.id = acting for key share;
  if not found then
    raise exception 'os.verdict_write: the principal is absent' using errcode = 'insufficient_privilege';
  end if;
  -- The sign-in could have changed while we waited. Take a fresh snapshot.
  perform 1 where os.fn_is_ceo() and os.fn_actor() = acting;
  if not found then
    raise exception 'os.verdict_write: the same CEO must still be signed in' using errcode = 'insufficient_privilege';
  end if;

  if not exists (
    select 1 from os.artifacts a where a.job_id = verdict_write.job and a.number = verdict_write.artifact
  ) then
    raise exception 'os.verdict_write: artifact.no_such: the job has no such version' using errcode = 'OS001';
  end if;
  select v.* into original from os.verdicts v where v.request_id = verdict_write.request;
  if found then
    if original.job_id = verdict_write.job and original.artifact = verdict_write.artifact and
       original.level is not distinct from verdict_write.level and original.words = verdict_write.words then
      return original.number;
    end if;
    raise exception 'os.verdict_write: verdict.request_reused: give a fresh request' using errcode = 'OS001';
  end if;

  -- Only another job can race this insert. The unique key may wait
  -- even if that other call rolls back, so check the sign-in again.
  insert into os.verdicts as v (request_id, job_id, artifact, level, words, given_by, given_at)
  values (verdict_write.request, verdict_write.job, verdict_write.artifact, verdict_write.level,
          verdict_write.words, acting, pg_catalog.clock_timestamp())
  on conflict (request_id) do nothing returning v.number into made;
  perform 1 where os.fn_is_ceo() and os.fn_actor() = acting;
  if not found then
    raise exception 'os.verdict_write: the same CEO must still be signed in' using errcode = 'insufficient_privilege';
  end if;
  if made is null then
    raise exception 'os.verdict_write: verdict.request_reused: give a fresh request' using errcode = 'OS001';
  end if;
  perform os.fn_event('verdict.given', acting, null, null, verdict_write.job, null, null,
    pg_catalog.jsonb_build_object('verdict', made, 'artifact', verdict_write.artifact, 'level', verdict_write.level), false);
  if exists (
    select 1 from os.jobs j where j.id = verdict_write.job and j.status in ('received', 'routed', 'working', 'waiting')
  ) then
    perform os.fn_answers_write(verdict_write.job, acting);
  end if;
  return made;
end
$door$;
revoke all on function os.verdict_write(pg_catalog.uuid, pg_catalog.uuid, pg_catalog.int4, pg_catalog.text, pg_catalog.text) from public;
grant execute on function os.verdict_write(pg_catalog.uuid, pg_catalog.uuid, pg_catalog.int4, pg_catalog.text, pg_catalog.text) to authenticated;
comment on function os.verdict_write(pg_catalog.uuid, pg_catalog.uuid, pg_catalog.int4, pg_catalog.text, pg_catalog.text) is 'door: record the words and level given for this exact version once per request';

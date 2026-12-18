create or replace function os.action_decide(request pg_catalog.uuid, action_hash pg_catalog.text, approve pg_catalog.bool, words pg_catalog.text) returns pg_catalog.text
  language plpgsql security definer set search_path = pg_catalog, pg_temp
as $door$
declare
  acting pg_catalog.uuid;
  proposal os.action_requests%rowtype;
  prior os.releases%rowtype;
  answer pg_catalog.text;
  event_number pg_catalog.int8;
  desk_number pg_catalog.int4;
begin
  select case when os.fn_is_ceo() then os.fn_actor() end into acting;
  if acting is null then
    raise exception 'os.action_decide: only the CEO may answer' using errcode = '42501';
  end if;
  if $1 is null or $2 is null or $2 collate pg_catalog."C" !~ '^[0-9a-f]{64}$' or $3 is null
     or (not $3 and $4 is null) or ($4 is not null and (
       pg_catalog.char_length($4) not between 1 and 1000 or
       $4 collate pg_catalog."C" ~ E'[\\U000e0000-\\U000e007f]' or
       $4 collate pg_catalog."C" !~ E'[^\\u0001-\\u001f\\u007f-\\u009f\\u2028\\u2029\\u0020\\u00a0\\u00ad\\u061c\\u1680\\u180e\\u2000-\\u200f\\u202a-\\u202f\\u205f-\\u206f\\u3000\\ufeff]')) then
    raise exception 'os.action_decide: name an exact request and give words for a refusal' using errcode = '22023';
  end if;
  if pg_catalog.current_setting('transaction_isolation') <> 'read committed' then
    raise exception 'os.action_decide: law.read_committed: use a read committed transaction' using errcode = 'OS001';
  end if;
  if os.fn_looks_secret($4) then
    raise exception 'os.action_decide: action.looks_secret: change the answer' using errcode = 'OS001';
  end if;
  select a.* into proposal from os.action_requests a where a.id = $1;
  if not found then
    raise exception 'os.action_decide: action.no_such: name a recorded request' using errcode = 'OS001';
  end if;
  perform j.id from os.jobs j where j.id = proposal.job_id for no key update;
  perform os.fn_action_lock(proposal.job_id, proposal.id, proposal.effect, false);
  perform 1 where os.fn_is_ceo() and os.fn_actor() = acting;
  if not found then
    raise exception 'os.action_decide: the same CEO must still be signed in' using errcode = '42501';
  end if;
  if proposal.class <> 'gated' then
    raise exception 'os.action_decide: action.not_gated: only a delivery needs a release' using errcode = 'OS001';
  end if;
  if proposal.action_hash <> $2 then
    raise exception 'os.action_decide: action.wrong_hash: the reviewed action differs' using errcode = 'OS001';
  end if;
  answer := case when $3 then 'approved' else 'rejected' end;
  select r.* into prior from os.releases r where r.request_id = $1;
  if found then
    if prior.approved <> $3 or prior.decided_by <> acting or prior.words is distinct from $4 then
      raise exception 'os.action_decide: action.decided: another decision already stands' using errcode = 'OS001';
    end if;
    -- Replay observes permanent loss under the existing locks. Only the sweep
    -- or another authoritative recheck records it.
    if prior.approved and os.fn_action_check(proposal, 'dispatch') in
       ('void', 'version', 'check', 'choice', 'screen', 'desk', 'authority', 'job') then
      return 'void';
    end if;
    return answer;
  end if;
  if os.fn_action_status($1) = 'void' then return 'void'; end if;
  if os.fn_reply_pending(proposal.job_id) then
    raise exception 'os.action_decide: action.reply_held: a client message needs review' using errcode = 'OS001';
  end if;
  if os.fn_action_recheck($1, acting, false) = 'void' then
    answer := 'void';
  else
    if os.fn_action_eligibility($1, 'question') is distinct from 'eligible' then
      raise exception 'os.action_decide: action.conflict: the request has no open question' using errcode = 'OS001';
    end if;
    event_number := os.fn_event('release.answered', acting, null, null, null, proposal.part_id, null,
      pg_catalog.jsonb_build_object('request', $1, 'approved', $3), false);
    select coalesce(pg_catalog.max(e.number), 0) + 1 into desk_number
      from os.desk_entries e where e.job_id = proposal.job_id;
    insert into os.releases (
      request_id, job_id, artifact, manifest_hash, action_hash, class, approved, decided_by, decided_at,
      words, event_id, entry, outbox_id
    ) values (
      proposal.id, proposal.job_id, proposal.artifact, proposal.manifest_hash, proposal.action_hash,
      proposal.class, $3, acting, pg_catalog.clock_timestamp(), $4, event_number, desk_number,
      case when $3 then proposal.id end
    );
    perform os.fn_answers_write(proposal.job_id, acting);
    if not exists (
      select 1 from os.desk_entries e where e.job_id = proposal.job_id and e.number = desk_number
        and e.kind = 'answer' and e.actor_id = acting
        and e.body::pg_catalog.jsonb -> 'answers' -> 0 ->> 'request' = proposal.id::pg_catalog.text
    ) then
      raise exception 'os.action_decide: the protected answer is missing' using errcode = '23001';
    end if;
    if $3 then perform os.fn_action_queue(proposal.id, acting); end if;
    notify os_wake;
  end if;
  perform 1 where os.fn_is_ceo() and os.fn_actor() = acting;
  if not found then
    raise exception 'os.action_decide: the same CEO must still be signed in' using errcode = '42501';
  end if;
  return answer;
end
$door$;
revoke all on function os.action_decide(pg_catalog.uuid, pg_catalog.text, pg_catalog.bool, pg_catalog.text) from public;
grant execute on function os.action_decide(pg_catalog.uuid, pg_catalog.text, pg_catalog.bool, pg_catalog.text) to authenticated;
comment on function os.action_decide(pg_catalog.uuid, pg_catalog.text, pg_catalog.bool, pg_catalog.text) is 'door: sign one exact decision and enqueue only an affirmative answer';

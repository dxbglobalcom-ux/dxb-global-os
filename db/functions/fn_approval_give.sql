-- The caller has verified the message. Its source owns the key,
-- while the authority and the job decide whose answer can count.
create or replace function os.fn_approval_give(ask pg_catalog.uuid, artifact pg_catalog.int4, deal pg_catalog.uuid,
  approved pg_catalog.bool, words pg_catalog.text, source pg_catalog.uuid, use pg_catalog.uuid, authority pg_catalog.uuid,
  source_key pg_catalog.text, digest pg_catalog.text, said_at pg_catalog.timestamptz) returns pg_catalog.text
  language plpgsql security definer set search_path = pg_catalog, pg_temp
as $door$
declare
  edges    constant pg_catalog.text := E'[\\u0020\\u00a0\\u00ad\\u061c\\u1680\\u180e\\u2000-\\u200f\\u202a-\\u202f\\u205f-\\u206f\\u3000\\ufeff]';
  parent pg_catalog.uuid;
  job_status pg_catalog.text;
  original os.approvals;
  facts pg_catalog.record;
  result pg_catalog.text;
  payload pg_catalog.jsonb;
  lacking pg_catalog.int8 := 0;
begin
  if fn_approval_give.ask is null or fn_approval_give.artifact is null or fn_approval_give.artifact < 1 or
     fn_approval_give.deal is null or fn_approval_give.approved is null or
     fn_approval_give.source is null or fn_approval_give.use is null or fn_approval_give.authority is null or
     fn_approval_give.source_key is null or pg_catalog.octet_length(fn_approval_give.source_key) not between 1 and 1000 or
     fn_approval_give.source_key collate pg_catalog."C" ~ E'[\\u0001-\\u001f\\u007f-\\u009f\\u2028\\u2029\\U000e0000-\\U000e007f]' or
     (pg_catalog.left(fn_approval_give.source_key, 1) || pg_catalog.right(fn_approval_give.source_key, 1))
       collate pg_catalog."C" ~ edges or
     fn_approval_give.digest is null or fn_approval_give.digest collate pg_catalog."C" !~ '^[0-9a-f]{64}$' or
     fn_approval_give.said_at is null or not pg_catalog.isfinite(fn_approval_give.said_at) or
     fn_approval_give.said_at > pg_catalog.clock_timestamp() or
     (not fn_approval_give.approved and fn_approval_give.words is null) or
     (fn_approval_give.words is not null and (pg_catalog.char_length(fn_approval_give.words) not between 1 and 4000 or
       fn_approval_give.words collate pg_catalog."C" ~ E'[\\U000e0000-\\U000e007f]' or
       fn_approval_give.words collate pg_catalog."C" !~ E'[^\\u0001-\\u001f\\u007f-\\u009f\\u2028\\u2029\\u0020\\u00a0\\u00ad\\u061c\\u1680\\u180e\\u2000-\\u200f\\u202a-\\u202f\\u205f-\\u206f\\u3000\\ufeff]')) then
    raise exception 'os.fn_approval_give: name the message, question, deal and version and give words for a refusal'
      using errcode = 'invalid_parameter_value';
  end if;
  if not exists (
    select 1 from os.message_sources s join os.channel_uses u on u.channel_id = s.channel_id
     where s.id = fn_approval_give.source and u.id = fn_approval_give.use
  ) then
    raise exception 'os.fn_approval_give: name a source and use of one channel' using errcode = 'invalid_parameter_value';
  end if;
  if pg_catalog.current_setting('transaction_isolation') <> 'read committed' then
    raise exception 'os.fn_approval_give: law.read_committed: use a read committed transaction' using errcode = 'OS001';
  end if;
  if os.fn_looks_secret(fn_approval_give.words) then
    raise exception 'os.fn_approval_give: approval.looks_secret: check the message' using errcode = 'OS001';
  end if;

  perform s.id from os.message_sources s where s.id = fn_approval_give.source for no key update;
  select q.job_id into parent from os.asks q where q.id = fn_approval_give.ask and q.kind = 'approval' for no key update;
  if not found then
    raise exception 'os.fn_approval_give: name an approval question' using errcode = 'invalid_parameter_value';
  end if;
  select j.status into strict job_status from os.jobs j where j.id = parent for no key update;

  -- Two sources can answer one question. One source can also send
  -- the same key for two different questions. Check the key first.
  result := case when fn_approval_give.approved then 'approved' else 'refused' end;
  select a.* into original from os.approvals a
   where a.source_id = fn_approval_give.source and a.source_key = fn_approval_give.source_key;
  if found then
    if original.ask_id = fn_approval_give.ask and original.artifact = fn_approval_give.artifact and
       original.deal_id = fn_approval_give.deal and original.approved = fn_approval_give.approved and
       original.words is not distinct from fn_approval_give.words and original.use_id = fn_approval_give.use and
       original.authority_id = fn_approval_give.authority and original.digest = fn_approval_give.digest and
       original.said_at = fn_approval_give.said_at then
      return result;
    end if;
    raise exception 'os.fn_approval_give: approval.message_changed: the message differs' using errcode = 'OS001';
  end if;
  if exists (select 1 from os.approvals a where a.ask_id = fn_approval_give.ask) then
    raise exception 'os.fn_approval_give: approval.answered: another message answered this question' using errcode = 'OS001';
  end if;
  if job_status in ('delivered', 'closed', 'cancelled', 'failed') then
    raise exception 'os.fn_approval_give: approval.job_ended: the job has ended' using errcode = 'OS001';
  end if;

  -- Read the four conditions and any conflicting answer together after
  -- the waits. A message can predate the question but must follow the version.
  select j.company_id, j.client_id, j.book_id, s.channel_id, a.contact_id, a.party_id, p.id as giver,
         r.id = j.client_id and r.kind = 'client' and c.erased_at is null and p.id is not null
           and (s.party_id is null or s.party_id = a.party_id)
           and a.starts_at <= fn_approval_give.said_at and (a.ends_at is null or fn_approval_give.said_at < a.ends_at)
           and r.starts_at <= fn_approval_give.said_at and (r.ends_at is null or fn_approval_give.said_at < r.ends_at)
           as authorised,
         u.company_id = j.company_id and u.channel_id = s.channel_id and (u.client_id is null or u.client_id = j.client_id)
           and u.starts_at <= fn_approval_give.said_at and (u.ends_at is null or fn_approval_give.said_at < u.ends_at)
           as theirs,
         b.deal_id = fn_approval_give.deal as same_deal,
         f.made_at < fn_approval_give.said_at as offered,
         exists (
           select 1 from os.approvals prior
            where prior.job_id = j.id and prior.artifact = fn_approval_give.artifact
              and prior.approved <> fn_approval_give.approved and prior.said_at >= fn_approval_give.said_at
         ) as overtaken,
         pg_catalog.clock_timestamp() as given_at
    into strict facts
    from os.jobs j cross join os.message_sources s
    left join os.contact_authorities a on a.id = fn_approval_give.authority
    left join os.relationships r on r.id = a.relationship_id
    left join os.contacts c on c.id = a.contact_id
    left join os.principals p on p.contact_id = c.id
    left join os.channel_uses u on u.id = fn_approval_give.use
    left join os.job_births b on b.job_id = j.id
    left join os.ask_versions v on v.ask_id = fn_approval_give.ask and v.artifact = fn_approval_give.artifact
    left join os.artifacts f on f.job_id = j.id and f.number = v.artifact
   where j.id = parent and s.id = fn_approval_give.source;
  if facts.authorised is not true then
    raise exception 'os.fn_approval_give: approval.not_authorised: the sender cannot answer' using errcode = 'OS001';
  end if;
  if facts.theirs is not true then
    raise exception 'os.fn_approval_give: approval.channel_not_theirs: this use cannot carry the answer' using errcode = 'OS001';
  end if;
  if facts.same_deal is not true then
    raise exception 'os.fn_approval_give: approval.other_deal: name the commission for this job' using errcode = 'OS001';
  end if;
  if facts.offered is not true then
    raise exception 'os.fn_approval_give: approval.other_version: the message must answer for the offered version'
      using errcode = 'OS001';
  end if;
  if facts.overtaken then
    raise exception 'os.fn_approval_give: approval.overtaken: a contrary answer was given at the same time or later'
      using errcode = 'OS001';
  end if;
  if fn_approval_give.said_at > facts.given_at then
    raise exception 'os.fn_approval_give: the clock moved behind the message' using errcode = 'invalid_parameter_value';
  end if;

  insert into os.approvals (ask_id, kind, job_id, artifact, company_id, client_id, deal_id,
    source_id, use_id, channel_id, authority_id, contact_id, party_id, given_by,
    approved, words, source_key, digest, said_at, given_at)
  values (fn_approval_give.ask, 'approval', parent, fn_approval_give.artifact, facts.company_id, facts.client_id,
    fn_approval_give.deal, fn_approval_give.source, fn_approval_give.use, facts.channel_id, fn_approval_give.authority,
    facts.contact_id, facts.party_id, facts.giver, fn_approval_give.approved, fn_approval_give.words,
    fn_approval_give.source_key, fn_approval_give.digest, fn_approval_give.said_at, facts.given_at);
  payload := pg_catalog.jsonb_build_object('ask', fn_approval_give.ask, 'approved', fn_approval_give.approved);
  if facts.book_id is not null then
    select pg_catalog.count(*) into lacking from os.fn_needs_unmet(facts.book_id);
    if lacking > 0 then
      payload := payload || pg_catalog.jsonb_build_object('lacking', lacking);
    end if;
  end if;
  perform os.fn_event('approval.answered', facts.giver, null, null, parent, null, null, payload, lacking > 0);
  perform os.fn_answers_write(parent, facts.giver);
  notify os_wake;
  return result;
end
$door$;
revoke all on function os.fn_approval_give(pg_catalog.uuid, pg_catalog.int4, pg_catalog.uuid, pg_catalog.bool, pg_catalog.text, pg_catalog.uuid, pg_catalog.uuid, pg_catalog.uuid, pg_catalog.text, pg_catalog.text, pg_catalog.timestamptz) from public;
comment on function os.fn_approval_give(pg_catalog.uuid, pg_catalog.int4, pg_catalog.uuid, pg_catalog.bool, pg_catalog.text, pg_catalog.uuid, pg_catalog.uuid, pg_catalog.uuid, pg_catalog.text, pg_catalog.text, pg_catalog.timestamptz) is 'door of doors: record one verified client message about the offered version';

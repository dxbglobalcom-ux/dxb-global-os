-- The intake path owns the disposition. Its deferred key forces it to
-- commit beside this change and, for an unanswered offer, the first no.
create or replace function os.fn_correction_write(ask pg_catalog.uuid, artifact pg_catalog.int4,
  deal pg_catalog.uuid, words pg_catalog.text, source pg_catalog.uuid, use pg_catalog.uuid,
  authority pg_catalog.uuid, source_key pg_catalog.text, digest pg_catalog.text, said_at pg_catalog.timestamptz,
  sending pg_catalog.uuid, received_at pg_catalog.timestamptz) returns pg_catalog.uuid
  language plpgsql security definer set search_path = pg_catalog, pg_temp
as $door$
declare
  question pg_catalog.record;
  job_status pg_catalog.text;
  original os.job_corrections;
  retained os.reply_holds;
  made pg_catalog.uuid;
begin
  if fn_correction_write.ask is null or fn_correction_write.artifact is null or fn_correction_write.artifact < 1 or
     fn_correction_write.deal is null or fn_correction_write.sending is null or
     fn_correction_write.source is null or fn_correction_write.use is null or fn_correction_write.authority is null or
     fn_correction_write.source_key is null or pg_catalog.octet_length(fn_correction_write.source_key) not between 1 and 1000 or
     fn_correction_write.digest is null or fn_correction_write.digest collate pg_catalog."C" !~ '^[0-9a-f]{64}$' or
     fn_correction_write.said_at is null or not pg_catalog.isfinite(fn_correction_write.said_at) or
     fn_correction_write.received_at is null or not pg_catalog.isfinite(fn_correction_write.received_at) or
     fn_correction_write.said_at > pg_catalog.clock_timestamp() or
     fn_correction_write.words is null or pg_catalog.char_length(fn_correction_write.words) not between 1 and 4000 or
     fn_correction_write.words collate pg_catalog."C" ~ E'[\\U000e0000-\\U000e007f]' or
     fn_correction_write.words collate pg_catalog."C" !~ E'[^\\u0001-\\u001f\\u007f-\\u009f\\u2028\\u2029\\u0020\\u00a0\\u00ad\\u061c\\u1680\\u180e\\u2000-\\u200f\\u202a-\\u202f\\u205f-\\u206f\\u3000\\ufeff]' then
    raise exception 'os.fn_correction_write: identify the message, offer and requested change' using errcode = '22023';
  end if;
  if pg_catalog.current_setting('transaction_isolation') <> 'read committed' then
    raise exception 'os.fn_correction_write: law.read_committed: use a read committed transaction' using errcode = 'OS001';
  end if;
  if os.fn_looks_secret(fn_correction_write.words) then
    raise exception 'os.fn_correction_write: approval.looks_secret: check the message' using errcode = 'OS001';
  end if;

  perform s.id from os.message_sources s where s.id = fn_correction_write.source for no key update;
  select q.job_id, q.part_id, q.sending into question from os.asks q
   where q.id = fn_correction_write.ask and q.kind = 'approval' for no key update;
  if not found then
    raise exception 'os.fn_correction_write: name an approval question' using errcode = '22023';
  end if;
  select j.status into strict job_status from os.jobs j where j.id = question.job_id for no key update;

  select c.* into original from os.job_corrections c
   where c.source_id = fn_correction_write.source and c.source_key = fn_correction_write.source_key;
  if found then
    if original.ask_id = fn_correction_write.ask and original.artifact = fn_correction_write.artifact
       and original.deal_id = fn_correction_write.deal and original.words = fn_correction_write.words
       and original.use_id = fn_correction_write.use and original.authority_id = fn_correction_write.authority
       and original.digest = fn_correction_write.digest and original.said_at = fn_correction_write.said_at
       and original.sending = fn_correction_write.sending and original.received_at = fn_correction_write.received_at then
      return original.id;
    end if;
    raise exception 'os.fn_correction_write: correction.message_changed: the change differs' using errcode = 'OS001';
  end if;
  if job_status in ('delivered', 'closed', 'cancelled', 'failed') then
    raise exception 'os.fn_correction_write: approval.job_ended: the job has ended' using errcode = 'OS001';
  end if;
  select h.* into retained from os.reply_holds h
   where h.source_id = fn_correction_write.source and h.source_key = fn_correction_write.source_key
     and h.job_id = question.job_id and not exists (
       select from os.reply_dispositions d where d.source_id = h.source_id and d.source_key = h.source_key
     );
  if not found then
    raise exception 'os.fn_correction_write: correction.no_hold: a pending message is required' using errcode = 'OS001';
  end if;
  perform os.fn_action_lock(question.job_id, question.sending, 'delivery', false);
  perform os.fn_client_reply_verify(fn_correction_write.ask, fn_correction_write.artifact, fn_correction_write.deal,
    false, fn_correction_write.source, fn_correction_write.use, fn_correction_write.authority,
    fn_correction_write.said_at, fn_correction_write.sending, fn_correction_write.received_at, 'fn_correction_write');

  if retained.digest <> fn_correction_write.digest or retained.received_at <> fn_correction_write.received_at or
     retained.sending <> question.sending or retained.ask_id <> fn_correction_write.ask or exists (
       select from os.approvals a where a.source_id = retained.source_id and a.source_key = retained.source_key
     ) then
    raise exception 'os.fn_correction_write: correction.message_changed: verify the retained message' using errcode = 'OS001';
  end if;
  if not exists (
    select from os.job_completion_terms t join os.commission_terms c on c.deal_id = t.deal_id
     where t.job_id = question.job_id and c.profile_id = t.profile_id and c.corrections
  ) then
    raise exception 'os.fn_correction_write: correction.out_of_scope: the terms do not cover changes' using errcode = 'OS001';
  end if;

  if not exists (select from os.approvals a where a.ask_id = fn_correction_write.ask) then
    perform os.fn_approval_give(fn_correction_write.ask, fn_correction_write.artifact, fn_correction_write.deal,
      false, fn_correction_write.words, fn_correction_write.source, fn_correction_write.use, fn_correction_write.authority,
      fn_correction_write.source_key, fn_correction_write.digest, fn_correction_write.said_at,
      fn_correction_write.sending, fn_correction_write.received_at);
  end if;
  made := pg_catalog.gen_random_uuid();
  insert into os.job_corrections (id, job_id, part_id, ask_id, sending, artifact, deal_id, words,
    source_id, use_id, authority_id, source_key, digest, said_at, received_at)
  values (made, question.job_id, question.part_id, fn_correction_write.ask, question.sending,
    fn_correction_write.artifact, fn_correction_write.deal, fn_correction_write.words, retained.source_id,
    fn_correction_write.use, fn_correction_write.authority, retained.source_key, retained.digest,
    fn_correction_write.said_at, retained.received_at);
  notify os_wake;
  return made;
end
$door$;
revoke all on function os.fn_correction_write(pg_catalog.uuid, pg_catalog.int4, pg_catalog.uuid, pg_catalog.text,
  pg_catalog.uuid, pg_catalog.uuid, pg_catalog.uuid, pg_catalog.text, pg_catalog.text, pg_catalog.timestamptz,
  pg_catalog.uuid, pg_catalog.timestamptz) from public;
comment on function os.fn_correction_write(pg_catalog.uuid, pg_catalog.int4, pg_catalog.uuid, pg_catalog.text,
  pg_catalog.uuid, pg_catalog.uuid, pg_catalog.uuid, pg_catalog.text, pg_catalog.text, pg_catalog.timestamptz,
  pg_catalog.uuid, pg_catalog.timestamptz) is 'door of doors: link one verified correction to the original sample answer';

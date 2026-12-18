-- The writer holds source, question, job and delivery resources.
-- Read all changing rights and all evidence from the same snapshot.
create or replace function os.fn_client_reply_verify(ask pg_catalog.uuid, artifact pg_catalog.int4,
  deal pg_catalog.uuid, approved pg_catalog.bool, source pg_catalog.uuid, use pg_catalog.uuid,
  authority pg_catalog.uuid, said_at pg_catalog.timestamptz, sending pg_catalog.uuid,
  received_at pg_catalog.timestamptz, door pg_catalog.text,
  out company_id pg_catalog.uuid, out client_id pg_catalog.uuid, out book_id pg_catalog.uuid,
  out channel_id pg_catalog.uuid, out contact_id pg_catalog.uuid, out party_id pg_catalog.uuid,
  out giver pg_catalog.uuid, out given_at pg_catalog.timestamptz)
  language plpgsql stable security definer set search_path = pg_catalog, pg_temp
as $door$
declare
  facts pg_catalog.record;
begin
  select j.company_id, j.client_id, j.book_id, s.channel_id, a.contact_id, a.party_id, p.id as giver,
         r.id = j.client_id and r.kind = 'client' and c.erased_at is null and p.id is not null
           and (s.party_id is null or s.party_id = a.party_id)
           and a.starts_at <= fn_client_reply_verify.said_at
           and (a.ends_at is null or fn_client_reply_verify.said_at < a.ends_at)
           and r.starts_at <= fn_client_reply_verify.said_at
           and (r.ends_at is null or fn_client_reply_verify.said_at < r.ends_at) as authorised,
         u.company_id = j.company_id and u.channel_id = s.channel_id and (u.client_id is null or u.client_id = j.client_id)
           and u.starts_at <= fn_client_reply_verify.said_at
           and (u.ends_at is null or fn_client_reply_verify.said_at < u.ends_at) as theirs,
         b.deal_id = fn_client_reply_verify.deal and x.deal_id = fn_client_reply_verify.deal as same_deal,
         x.contact_id = a.contact_id and x.party_id = a.party_id and x.authority_id = a.id
           and x.use_id = u.id and x.channel_id = s.channel_id and x.client_id = j.client_id
           and b.giver_id = p.id as same_recipient,
         q.sending = fn_client_reply_verify.sending
           and q.id = (select k.id from os.asks k where k.part_id = q.part_id order by k.number desc limit 1)
           and x.id = (
             select newer.id from os.action_requests newer join os.delivery_receipts receipt on receipt.request_id = newer.id
              where newer.part_id = q.part_id and newer.purpose = 'sample' order by newer.number desc limit 1
           ) as latest,
         v.artifact = sent.artifact and f.made_at <= sent.sent_at and sent.sent_at < fn_client_reply_verify.said_at as offered,
         exists (
           select from os.approvals prior where prior.job_id = j.id and prior.artifact = fn_client_reply_verify.artifact
             and prior.approved <> fn_client_reply_verify.approved and prior.said_at >= fn_client_reply_verify.said_at
         ) as overtaken,
         pg_catalog.clock_timestamp() as given_at
    into strict facts from os.asks q join os.jobs j on j.id = q.job_id
    join os.message_sources s on s.id = fn_client_reply_verify.source
    left join os.contact_authorities a on a.id = fn_client_reply_verify.authority
    left join os.relationships r on r.id = a.relationship_id
    left join os.contacts c on c.id = a.contact_id
    left join os.principals p on p.contact_id = c.id
    left join os.channel_uses u on u.id = fn_client_reply_verify.use
    left join os.job_births b on b.job_id = j.id
    left join os.ask_versions v on v.ask_id = q.id and v.artifact = fn_client_reply_verify.artifact
    left join os.artifacts f on f.job_id = j.id and f.number = v.artifact
    left join os.delivery_receipts sent on sent.request_id = q.sending
    left join os.action_requests x on x.id = sent.request_id and x.purpose = 'sample'
   where q.id = fn_client_reply_verify.ask;
  if facts.authorised is not true then
    raise exception 'os.%: approval.not_authorised: the sender cannot answer', door using errcode = 'OS001';
  end if;
  if facts.theirs is not true then
    raise exception 'os.%: approval.channel_not_theirs: this use cannot carry the answer', door using errcode = 'OS001';
  end if;
  if facts.same_deal is not true then
    raise exception 'os.%: approval.other_deal: name the commission for this job', door using errcode = 'OS001';
  end if;
  if facts.latest is not true then
    raise exception 'os.%: approval.other_sending: answer for the latest confirmed sample', door using errcode = 'OS001';
  end if;
  if facts.same_recipient is not true then
    raise exception 'os.%: approval.other_recipient: only the recipient can answer', door using errcode = 'OS001';
  end if;
  if facts.offered is not true then
    raise exception 'os.%: approval.other_version: answer for the version after it was sent', door using errcode = 'OS001';
  end if;
  if fn_client_reply_verify.said_at > fn_client_reply_verify.received_at or fn_client_reply_verify.received_at > facts.given_at then
    raise exception 'os.%: approval.bad_time: verify the time of receipt', door using errcode = 'OS001';
  end if;
  if facts.overtaken then
    raise exception 'os.%: approval.overtaken: a contrary answer was given at the same time or later', door using errcode = 'OS001';
  end if;
  company_id := facts.company_id;
  client_id := facts.client_id;
  book_id := facts.book_id;
  channel_id := facts.channel_id;
  contact_id := facts.contact_id;
  party_id := facts.party_id;
  giver := facts.giver;
  given_at := facts.given_at;
end
$door$;
revoke all on function os.fn_client_reply_verify(pg_catalog.uuid, pg_catalog.int4, pg_catalog.uuid, pg_catalog.bool,
  pg_catalog.uuid, pg_catalog.uuid, pg_catalog.uuid, pg_catalog.timestamptz, pg_catalog.uuid, pg_catalog.timestamptz, pg_catalog.text) from public;
comment on function os.fn_client_reply_verify(pg_catalog.uuid, pg_catalog.int4, pg_catalog.uuid, pg_catalog.bool,
  pg_catalog.uuid, pg_catalog.uuid, pg_catalog.uuid, pg_catalog.timestamptz, pg_catalog.uuid, pg_catalog.timestamptz, pg_catalog.text)
  is 'door of doors: verify a reply against the sender, route, deal, latest sample and confirmed delivery time';

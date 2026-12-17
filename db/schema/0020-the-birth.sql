-- A need used to name only its tool. No row tells us which seat to give
-- an old need to. Stop before changing anything, even beside a writer.
set local role os_owner;
lock table os.books, os.book_tools in access exclusive mode;
do $upgrade$
begin
  if exists (select 1 from os.book_tools) then
    raise exception '0020: a book already has a need without a seat role'
      using errcode = 'object_not_in_prerequisite_state';
  end if;
end
$upgrade$;

alter table os.books add column signed_in pg_catalog.xid8 not null default pg_catalog.pg_current_xact_id();
create or replace trigger books_fixed after update on os.books
  for each row execute function os.fn_fixed('id', 'job_type_id', 'version', 'path', 'hash', 'signed_in');
alter table os.books enable always trigger books_fixed;

alter table os.book_tools
  add column seat_role_id pg_catalog.uuid not null,
  drop constraint book_tools_pkey,
  add constraint book_tools_pkey primary key (book_id, seat_role_id, tool_id),
  add constraint book_tools_seat_role_fkey foreign key (seat_role_id) references os.seat_roles (id) on delete restrict;
comment on table os.book_tools is 'the tools each seat role needs for a version of a book';

-- A savepoint still belongs to the signing transaction. Rewriting the book
-- with its own values later changes its row version but never its signature.
create or replace function os.fn_book_signed() returns pg_catalog.trigger
  language plpgsql security definer set search_path = pg_catalog, pg_temp
as $guard$
begin
  if TG_WHEN <> 'AFTER' or TG_LEVEL <> 'ROW' or TG_OP <> 'INSERT' or TG_NARGS <> 0 or
     TG_RELID not in ('os.books'::pg_catalog.regclass, 'os.book_tools'::pg_catalog.regclass) then
    raise exception 'os.fn_book_signed: use an after insert trigger on each book or need'
      using errcode = 'trigger_protocol_violated';
  end if;
  if TG_RELID = 'os.books'::pg_catalog.regclass then
    if new.signed_in is distinct from pg_catalog.pg_current_xact_id() then
      raise exception 'os.fn_book_signed: sign the version in this transaction' using errcode = 'restrict_violation';
    end if;
    return null;
  end if;
  if not exists (
    select 1 from os.books b where b.id = new.book_id and b.signed_in = pg_catalog.pg_current_xact_id()
  ) then
    raise exception 'os.fn_book_signed: give the needs when signing the version' using errcode = 'restrict_violation';
  end if;
  -- Judge the pair now. A later change of wall or reach can leave the need unmet.
  if not exists (
    select 1 from os.seat_roles s cross join os.tools t
     where s.id = new.seat_role_id and t.id = new.tool_id and (s.wall = 'walled' or t.reach = 'door')
  ) then
    raise exception 'os.fn_book_signed: a machine tool needs a walled seat role' using errcode = 'check_violation';
  end if;
  return null;
end
$guard$;
revoke all on function os.fn_book_signed() from public;
comment on function os.fn_book_signed() is 'guard: bind a version and its possible seat and tool pairs to the signing transaction';

create trigger books_signed after insert on os.books
  for each row execute function os.fn_book_signed();
alter table os.books enable always trigger books_signed;
create trigger book_tools_signed after insert on os.book_tools
  for each row execute function os.fn_book_signed();
alter table os.book_tools enable always trigger book_tools_signed;
create trigger book_tools_kept before update or delete or truncate on os.book_tools
  for each statement execute function os.fn_keep();
alter table os.book_tools enable always trigger book_tools_kept;

-- The deal supplies the terms for a client's job. A message cannot widen them.
create table os.deals (
  id          pg_catalog.uuid primary key,
  company_id  pg_catalog.uuid not null,
  client_id   pg_catalog.uuid not null,
  job_type_id pg_catalog.uuid not null,
  output      pg_catalog.text not null,
  done        pg_catalog.text not null,
  measure     pg_catalog.text not null,
  value_tier  pg_catalog.text not null,
  due_at      pg_catalog.timestamptz,
  signed_at   pg_catalog.timestamptz not null,
  ends_at     pg_catalog.timestamptz,
  constraint deals_scope_key unique (id, company_id, client_id, job_type_id),
  constraint deals_client_fkey foreign key (company_id, client_id) references os.clients (company_id, id) on delete restrict,
  constraint deals_job_type_fkey foreign key (job_type_id) references os.job_types (id) on delete restrict,
  constraint deals_words_check check (
    pg_catalog.char_length(output) <= 1000 and
    output collate pg_catalog."C" ~ E'[^\\u0001-\\u001f\\u007f-\\u009f\\u2028\\u2029\\u0020\\u00a0\\u00ad\\u061c\\u1680\\u180e\\u2000-\\u200f\\u202a-\\u202f\\u205f-\\u206f\\u3000\\ufeff]' and
    pg_catalog.char_length(done) <= 1000 and
    done collate pg_catalog."C" ~ E'[^\\u0001-\\u001f\\u007f-\\u009f\\u2028\\u2029\\u0020\\u00a0\\u00ad\\u061c\\u1680\\u180e\\u2000-\\u200f\\u202a-\\u202f\\u205f-\\u206f\\u3000\\ufeff]' and
    pg_catalog.char_length(measure) <= 1000 and
    measure collate pg_catalog."C" ~ E'[^\\u0001-\\u001f\\u007f-\\u009f\\u2028\\u2029\\u0020\\u00a0\\u00ad\\u061c\\u1680\\u180e\\u2000-\\u200f\\u202a-\\u202f\\u205f-\\u206f\\u3000\\ufeff]'),
  constraint deals_value_tier_check check (value_tier in ('simple', 'normal', 'valuable')),
  constraint deals_due_at_check check (due_at is null or
    (due_at >= '2000-01-01 00:00:00+00'::pg_catalog.timestamptz and due_at < '10000-01-01 00:00:00+00'::pg_catalog.timestamptz)),
  constraint deals_times_check check (pg_catalog.isfinite(signed_at) and
    (ends_at is null or (pg_catalog.isfinite(ends_at) and ends_at > signed_at)))
);
comment on table os.deals is 'one signed commission for a client, with the work sold and how to judge its delivery';

create trigger deals_fixed after insert or update on os.deals
  for each row execute function os.fn_fixed('id', 'company_id', 'client_id', 'job_type_id', 'output', 'done',
    'measure', 'value_tier', 'due_at', 'signed_at', 'end=ends_at');
alter table os.deals enable always trigger deals_fixed;
create trigger deals_kept before delete or truncate on os.deals
  for each statement execute function os.fn_keep();
alter table os.deals enable always trigger deals_kept;

-- One person speaking for two parties has two contacts. Keep that distinction
-- even when the person's name and address are erased.
alter table os.principals
  add column contact_id pg_catalog.uuid unique,
  add constraint principals_contact_fkey foreign key (contact_id) references os.contacts (id) on delete restrict,
  add constraint principals_id_contact_key unique (id, contact_id),
  drop constraint principals_stands_for_check,
  add constraint principals_stands_for_check check (
    (kind = 'external') = (contact_id is not null) and
    case kind
      when 'service' then login is not null and sign_in is null and agent_id is null
      when 'human' then login is null and agent_id is null
      when 'agent' then agent_id is not null and login is null and sign_in is null
      when 'external' then login is null and sign_in is null and agent_id is null
      else false
    end);
create or replace trigger principals_fixed after update on os.principals
  for each row execute function os.fn_fixed('id', 'kind', 'login', 'agent_id', 'contact_id');
alter table os.principals enable always trigger principals_fixed;

create trigger contacts_fixed after update on os.contacts
  for each row execute function os.fn_fixed('id', 'party_id');
alter table os.contacts enable always trigger contacts_fixed;
alter table os.contact_authorities
  drop constraint contact_authorities_contact_fkey,
  add constraint contact_authorities_contact_fkey foreign key (contact_id, party_id)
    references os.contacts (id, party_id) on delete restrict,
  add constraint contact_authorities_person_key unique (id, contact_id, party_id);

create trigger channels_fixed after update on os.channels
  for each row execute function os.fn_fixed('id', 'platform');
alter table os.channels enable always trigger channels_fixed;
alter table os.channel_uses
  drop constraint channel_uses_channel_id_fkey,
  add constraint channel_uses_channel_id_fkey foreign key (channel_id) references os.channels (id) on delete restrict,
  add constraint channel_uses_channel_key unique (id, channel_id);

-- A mailbox counts once across all its uses. A subscriber may instead
-- bring its own numbering to an entrance shared with other subscribers.
create table os.message_sources (
  id         pg_catalog.uuid primary key,
  channel_id pg_catalog.uuid not null,
  name       pg_catalog.text not null,
  party_id   pg_catalog.uuid,
  constraint message_sources_channel_fkey foreign key (channel_id) references os.channels (id) on delete restrict,
  constraint message_sources_party_fkey foreign key (party_id) references os.parties (id) on delete restrict,
  constraint message_sources_name_key unique (channel_id, name),
  constraint message_sources_channel_key unique (id, channel_id),
  constraint message_sources_name_check check (name collate pg_catalog."C" ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  constraint message_sources_party_check check ((name = 'account') = (party_id is null))
);
comment on table os.message_sources is 'whose numbering identifies a message on this account';
create trigger message_sources_kept before update or delete or truncate on os.message_sources
  for each statement execute function os.fn_keep();
alter table os.message_sources enable always trigger message_sources_kept;

alter table os.jobs add constraint jobs_given_key unique (id, came_through, giver_id, job_type_id);
create index jobs_open_idx on os.jobs (owner_id, status) where status in ('received', 'routed', 'working', 'waiting');

-- A nullable client key alone cannot hold the difference between the company's
-- work and a client's. Bind that fact separately, as on the memory proposal.
create table os.job_births (
  job_id       pg_catalog.uuid primary key,
  company_id   pg_catalog.uuid not null,
  client_id    pg_catalog.uuid,
  own          pg_catalog.bool generated always as (client_id is null) stored,
  came_through pg_catalog.text not null,
  giver_id     pg_catalog.uuid not null,
  job_type_id  pg_catalog.uuid not null,
  deal_id      pg_catalog.uuid,
  turn         pg_catalog.int4,
  source_id    pg_catalog.uuid,
  use_id       pg_catalog.uuid,
  channel_id   pg_catalog.uuid,
  authority_id pg_catalog.uuid,
  contact_id   pg_catalog.uuid,
  party_id     pg_catalog.uuid,
  source_key   pg_catalog.text not null,
  digest       pg_catalog.text,
  said_at      pg_catalog.timestamptz not null,
  born_at      pg_catalog.timestamptz not null,
  constraint job_births_job_fkey foreign key (company_id, job_id) references os.jobs (company_id, id) on delete restrict,
  constraint job_births_job_own_fkey foreign key (job_id, own) references os.jobs (id, own) on delete restrict,
  constraint job_births_job_client_fkey foreign key (job_id, client_id) references os.jobs (id, client_id) on delete restrict,
  constraint job_births_given_fkey foreign key (job_id, came_through, giver_id, job_type_id)
    references os.jobs (id, came_through, giver_id, job_type_id) on delete restrict,
  constraint job_births_deal_key unique (deal_id, turn),
  constraint job_births_turn_check check (
    (turn is null) = (deal_id is null) and (turn is null or turn >= 1)),
  constraint job_births_deal_fkey foreign key (deal_id, company_id, client_id, job_type_id)
    references os.deals (id, company_id, client_id, job_type_id) on delete restrict,
  constraint job_births_message_source_fkey foreign key (source_id, channel_id)
    references os.message_sources (id, channel_id) on delete restrict,
  constraint job_births_use_fkey foreign key (company_id, use_id)
    references os.channel_uses (company_id, id) on delete restrict,
  constraint job_births_channel_fkey foreign key (use_id, channel_id)
    references os.channel_uses (id, channel_id) on delete restrict,
  constraint job_births_authority_fkey foreign key (authority_id, client_id)
    references os.contact_authorities (id, relationship_id) on delete restrict,
  constraint job_births_contact_fkey foreign key (authority_id, contact_id, party_id)
    references os.contact_authorities (id, contact_id, party_id) on delete restrict,
  constraint job_births_giver_fkey foreign key (giver_id, contact_id)
    references os.principals (id, contact_id) on delete restrict,
  constraint job_births_source_key unique nulls not distinct (came_through, source_id, source_key),
  constraint job_births_commission_check check ((deal_id is null) = (client_id is null)),
  constraint job_births_outside_check check (
    pg_catalog.num_nonnulls(source_id, use_id, channel_id, authority_id, contact_id, party_id, digest) =
      case when came_through = 'client' then 7 else 0 end),
  constraint job_births_source_check check (pg_catalog.octet_length(source_key) between 1 and 1000 and
    source_key collate pg_catalog."C" !~ E'[\\u0001-\\u001f\\u007f-\\u009f\\u2028\\u2029]'),
  constraint job_births_digest_check check (digest is null or digest collate pg_catalog."C" ~ '^[0-9a-f]{64}$'),
  constraint job_births_times_check check (
    pg_catalog.isfinite(said_at) and pg_catalog.isfinite(born_at) and said_at <= born_at)
);
comment on table os.job_births is 'the order that started a job and the authority and commission it carried then';
create trigger job_births_kept before update or delete or truncate on os.job_births
  for each statement execute function os.fn_keep();
alter table os.job_births enable always trigger job_births_kept;

-- The type supplies the checks. Requiring an earlier place on every edge
-- leaves no way for a part to depend on itself, even indirectly.
create table os.job_type_parts (
  job_type_id  pg_catalog.uuid not null,
  place        pg_catalog.int4 not null,
  kind         pg_catalog.text not null,
  origin       pg_catalog.text not null,
  rule         pg_catalog.text,
  mandatory    pg_catalog.bool not null,
  lane         pg_catalog.text not null,
  cap          pg_catalog.int4 not null,
  seat_role_id pg_catalog.uuid,
  headline     pg_catalog.text not null,
  body         pg_catalog.text not null,
  primary key (job_type_id, place),
  constraint job_type_parts_job_type_fkey foreign key (job_type_id) references os.job_types (id) on delete restrict,
  constraint job_type_parts_seat_role_fkey foreign key (seat_role_id) references os.seat_roles (id) on delete restrict,
  constraint job_type_parts_place_check check (place between 1 and 20),
  constraint job_type_parts_kind_check check (kind in ('plan', 'work', 'check', 'walk')),
  constraint job_type_parts_origin_check check (origin in ('own', 'class')),
  constraint job_type_parts_rule_check check (
    (origin = 'class') = (rule is not null) and (rule is null or (pg_catalog.length(rule) <= 64 and
      rule ~ '^[a-z][a-z0-9]*(_[a-z0-9]+)*([.][a-z][a-z0-9]*(_[a-z0-9]+)*)*$'))),
  constraint job_type_parts_mandatory_check check (mandatory or (origin <> 'class' and kind <> 'check')),
  constraint job_type_parts_lane_check check (lane in ('seat', 'studio', 'machine')),
  constraint job_type_parts_cap_check check (cap > 0),
  constraint job_type_parts_seat_check check ((origin = 'own') = (seat_role_id is null)),
  constraint job_type_parts_spec_check check (
    pg_catalog.char_length(headline) between 1 and 200 and
    headline collate pg_catalog."C" !~ E'[\\u0001-\\u001f\\u007f-\\u009f\\u2028\\u2029]' and
    (pg_catalog.left(headline, 1) || pg_catalog.right(headline, 1)) collate pg_catalog."C" !~ E'[\\u0020\\u00a0\\u00ad\\u061c\\u1680\\u180e\\u2000-\\u200f\\u202a-\\u202f\\u205f-\\u206f\\u3000\\ufeff]' and
    pg_catalog.char_length(body) <= 8000 and body collate pg_catalog."C" ~ E'[^\\u0001-\\u001f\\u007f-\\u009f\\u2028\\u2029\\u0020\\u00a0\\u00ad\\u061c\\u1680\\u180e\\u2000-\\u200f\\u202a-\\u202f\\u205f-\\u206f\\u3000\\ufeff]')
);
comment on table os.job_type_parts is 'the first parts of each job type, with their instructions and places';

create table os.job_type_part_needs (
  job_type_id pg_catalog.uuid not null,
  place       pg_catalog.int4 not null,
  needs_place pg_catalog.int4 not null,
  primary key (job_type_id, place, needs_place),
  constraint job_type_part_needs_part_fkey foreign key (job_type_id, place)
    references os.job_type_parts (job_type_id, place) on delete restrict,
  constraint job_type_part_needs_needs_fkey foreign key (job_type_id, needs_place)
    references os.job_type_parts (job_type_id, place) on delete restrict,
  constraint job_type_part_needs_older_check check (needs_place < place)
);
comment on table os.job_type_part_needs is 'which earlier places must finish before this part can start';

-- The brief, terms and card have no writing run. A worker can name them
-- as inputs, but cannot supply them through the desk.
alter table os.desk_entries
  drop constraint desk_entries_kind_check,
  add constraint desk_entries_kind_check check (
    kind in ('brief', 'terms', 'card', 'plan', 'decision', 'spec', 'result', 'handover', 'note', 'open_item')),
  drop constraint desk_entries_run_check,
  add constraint desk_entries_run_check check (
    ((run_id is null and from_part_id is null and kind in ('brief', 'terms', 'card', 'spec')) or
     (run_id is not null and from_part_id is not null and kind not in ('brief', 'terms', 'card'))) and
    (kind not in ('result', 'handover') or from_part_id is not distinct from part_id) and
    (kind <> 'note' or closes or from_part_id is distinct from part_id)),
  drop constraint desk_entries_body_check,
  add constraint desk_entries_body_check check (
    (body is not null or kind not in ('brief', 'terms', 'plan', 'spec')) and
    (body is null or body collate pg_catalog."C" ~ E'[^\\u0001-\\u001f\\u007f-\\u009f\\u2028\\u2029\\u0020\\u00a0\\u00ad\\u061c\\u1680\\u180e\\u2000-\\u200f\\u202a-\\u202f\\u205f-\\u206f\\u3000\\ufeff]'));
alter table os.desk_reads
  drop constraint desk_reads_shape_check,
  add constraint desk_reads_shape_check check (
    (entry is not null) = (what = 'entry') and (section is not null) = (what = 'headlines') and
    (budget is not null) = (what = 'slice') and (left_out is not null) = (what = 'slice') and
    id >= 0 and desk_at >= 0 and entries >= 0 and characters >= 0 and
    (entry is null or entry between 0 and desk_at) and
    (section is null or section in ('spec', 'card', 'brief', 'terms', 'decision', 'plan', 'handover', 'check_note',
                                   'input', 'own_result', 'own_note', 'note', 'open_item', 'result', 'all')) and
    (budget is null or budget >= 0) and (left_out is null or left_out >= 0));
create unique index desk_entries_one_terms_idx on os.desk_entries (job_id) where kind = 'terms' and replaces is null;
create unique index desk_entries_one_card_idx on os.desk_entries (job_id) where kind = 'card' and replaces is null;

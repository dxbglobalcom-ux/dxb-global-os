-- Stop the services for the upgrade. A wait without its original proof
-- cannot be made safe by assigning it to the most recent row.
set local role os_owner;
set local search_path = pg_catalog, pg_temp;

lock table os.message_sources, os.asks, os.screenings, os.jobs, os.runs, os.parts,
  os.tool_calls, os.desk_entries, os.desk_reads, os.contacts, os.channels, os.events,
  os.job_births, os.approvals in access exclusive mode;

do $upgrade$
begin
  if exists (select from os.jobs where waits_on = 'release') then
    raise exception '0023: release wait' using errcode = 'object_not_in_prerequisite_state';
  end if;
  if exists (select from os.jobs where waits_on = 'ruling') or exists (
    select from os.screenings s join os.jobs j on j.id = s.job_id
     where j.status in ('received','routed','working','waiting') and s.answer = 'asked'
       and not exists (select from os.screening_answers a where a.screening_id = s.id)
  ) then
    raise exception '0023: screening wait' using errcode = 'object_not_in_prerequisite_state';
  end if;
  if exists (select from os.asks where kind = 'approval') or exists (select from os.jobs where waits_on = 'approval') then
    raise exception '0023: approval question' using errcode = 'object_not_in_prerequisite_state';
  end if;
  if exists (
    select from os.parts p join os.jobs j on j.id = p.job_id
     where j.status in ('received','routed','working','waiting')
       and p.rule in ('delivery.screen','delivery.final','test.probe','reply.read')
  ) then
    raise exception '0023: reserved rule' using errcode = 'object_not_in_prerequisite_state';
  end if;
  if exists (select from os.jobs where status = 'delivered') then
    raise exception '0023: delivered job' using errcode = 'object_not_in_prerequisite_state';
  end if;
end
$upgrade$;

-- The two ends of the route retain their independent histories.
alter table os.contacts add column route_generation bigint not null default 0 check (route_generation >= 0);
alter table os.channels add column route_generation bigint not null default 0 check (route_generation >= 0);

-- A return to the same address still invalidates the earlier permission.
create or replace function os.fn_route_generation() returns pg_catalog.trigger
  language plpgsql security definer set search_path = pg_catalog, pg_temp
as $guard$
declare
  changed pg_catalog.bool;
begin
  if TG_WHEN <> 'BEFORE' or TG_LEVEL <> 'ROW' or TG_OP not in ('INSERT','UPDATE') or
     TG_RELID not in ('os.contacts'::pg_catalog.regclass, 'os.channels'::pg_catalog.regclass) then
    raise exception 'os.fn_route_generation: a route requires a contact or channel row'
      using errcode = 'trigger_protocol_violated';
  end if;
  if TG_OP = 'INSERT' then
    if new.route_generation is distinct from 0 then
      raise exception 'os.fn_route_generation: a route starts at zero' using errcode = 'restrict_violation';
    end if;
    return new;
  end if;
  if new.route_generation is distinct from old.route_generation then
    raise exception 'os.fn_route_generation: only a change of endpoint advances its generation'
      using errcode = 'restrict_violation';
  end if;
  if TG_RELID = 'os.contacts'::pg_catalog.regclass then
    changed := new.email collate pg_catalog."C" is distinct from old.email
            or new.erased_at is distinct from old.erased_at;
  else
    changed := new.platform_ref collate pg_catalog."C" is distinct from old.platform_ref
            or new.holder_company_id is distinct from old.holder_company_id
            or new.holder_party_id is distinct from old.holder_party_id;
  end if;
  if changed then
    -- bigint arithmetic refuses overflow.
    new.route_generation := old.route_generation + 1;
  end if;
  return new;
end
$guard$;
revoke all on function os.fn_route_generation() from public;
comment on function os.fn_route_generation() is 'guard: count each change of the address, account or holder exactly once';

create trigger contacts_route before insert or update on os.contacts
  for each row execute function os.fn_route_generation();
alter table os.contacts enable always trigger contacts_route;
create trigger channels_route before insert or update on os.channels
  for each row execute function os.fn_route_generation();
alter table os.channels enable always trigger channels_route;

create table os.delivery_accounts (
  company_id   uuid not null,
  client_id    uuid not null,
  owner_id     uuid not null references os.principals (id) on delete restrict,
  seat_role_id uuid not null references os.seat_roles (id) on delete restrict,
  primary key (company_id, client_id),
  foreign key (company_id, client_id) references os.clients (company_id, id) on delete restrict
);
comment on table os.delivery_accounts is 'the single owner and seat assigned to this client in this company';

-- A fault may follow a reading on the same run. Order attempts under
-- the job lock using both sets of ordinals, independent of clock changes.
create table os.delivery_reads (
  run_id        uuid primary key,
  job_id        uuid not null,
  part_id       uuid not null,
  artifact      integer not null,
  manifest_hash text not null,
  ruling_at     bigint not null references os.rulings (number) on delete restrict,
  reader_id     uuid not null references os.principals (id) on delete restrict,
  substantive   boolean not null,
  read_at       timestamptz not null check (isfinite(read_at)),
  ordinal       bigint not null check (ordinal > 0),
  unique (job_id, ordinal),
  unique (job_id, part_id, run_id, artifact, manifest_hash, ruling_at, reader_id),
  foreign key (job_id, part_id, run_id) references os.runs (job_id, part_id, id) on delete restrict,
  foreign key (job_id, artifact, manifest_hash) references os.artifacts (job_id, number, hash) on delete restrict
);
comment on table os.delivery_reads is 'the exact version and ruling revision handed to a delivery reader';
create index delivery_reads_latest_idx on os.delivery_reads (job_id, artifact, ordinal);

create table os.delivery_faults (
  run_id        uuid primary key,
  job_id        uuid not null,
  part_id       uuid not null,
  artifact      integer not null,
  manifest_hash text not null,
  reason        text not null check (reason in ('missing','damaged','oversize','secret','unreadable','stale_ruling')),
  actor_id      uuid not null references os.principals (id) on delete restrict,
  reported_at   timestamptz not null check (isfinite(reported_at)),
  ordinal       bigint not null check (ordinal > 0),
  unique (job_id, ordinal),
  foreign key (job_id, part_id, run_id) references os.runs (job_id, part_id, id) on delete restrict,
  foreign key (job_id, artifact, manifest_hash) references os.artifacts (job_id, number, hash) on delete restrict
);
comment on table os.delivery_faults is 'a technical inability to read one version without any judgement of its contents';
create index delivery_faults_latest_idx on os.delivery_faults (job_id, artifact, ordinal);

alter table os.screenings
  add column subject text not null default 'order',
  add column artifact integer,
  add column manifest_hash text,
  add column delivery_run uuid generated always as (case when subject = 'delivery' then run_id end) stored,
  add constraint screenings_subject_check check (
    (subject = 'order' and artifact is null and manifest_hash is null) or
    (subject = 'delivery' and artifact is not null and manifest_hash is not null)),
  add constraint screenings_version_fkey foreign key (job_id, artifact, manifest_hash)
    references os.artifacts (job_id, number, hash) on delete restrict,
  add constraint screenings_read_fkey foreign key (job_id, part_id, delivery_run, artifact, manifest_hash, ruling_at, screened_by)
    references os.delivery_reads (job_id, part_id, run_id, artifact, manifest_hash, ruling_at, reader_id) on delete restrict,
  add constraint screenings_subject_key unique (id, job_id, artifact, manifest_hash, ruling_at);
alter table os.screenings alter column subject drop default;
create index screenings_delivery_idx on os.screenings (job_id, artifact, ruling_at, number) where subject = 'delivery';

-- A historical slice has no review key. A missing pair is never evidence.
alter table os.desk_reads
  add column slice_key uuid unique,
  add column event_at bigint,
  add constraint desk_reads_review_check check (
    (slice_key is null and event_at is null) or
    (what = 'slice' and slice_key is not null and event_at is not null and event_at >= 0)),
  add constraint desk_reads_review_key unique (job_id, part_id, run_id, id);
create index desk_reads_latest_idx on os.desk_reads (run_id, what, id);

create table os.action_handlers (
  slug text primary key check (slug collate "C" ~ '^[a-z0-9]+(-[a-z0-9]+)*$')
);
comment on table os.action_handlers is 'vocabulary: receivers that the code can address';

create table os.action_rules (
  effect   text not null,
  revision integer not null,
  risk     text not null,
  class    text not null,
  primary key (effect, revision),
  unique (effect, revision, class),
  constraint action_rules_tuple_check check (
    (effect, revision, risk, class) in (('delivery',1,'locked','gated'),('probe',1,'ordinary','autonomous')))
);
comment on table os.action_rules is 'classification fixed at installation for each permitted effect';
insert into os.action_rules (effect, revision, risk, class)
values ('delivery',1,'locked','gated'), ('probe',1,'ordinary','autonomous');

create table os.action_requests (
  id               uuid primary key,
  number           bigint generated always as identity unique,
  job_id           uuid not null,
  company_id       uuid not null,
  part_id          uuid not null,
  run_id           uuid not null unique,
  requested_by     uuid not null references os.principals (id) on delete restrict,
  requested_at     timestamptz not null check (isfinite(requested_at)),
  effect           text not null,
  rule_revision    integer not null,
  class            text not null,
  handler          text not null references os.action_handlers (slug) on delete restrict,
  line             uuid not null,
  previous         uuid,
  slice_id         bigint not null,
  event_at         bigint not null check (event_at >= 0),
  action_hash      text not null check (action_hash collate "C" ~ '^[0-9a-f]{64}$'),
  outbox_id        uuid,
  purpose          text,
  client_id        uuid,
  deal_id          uuid,
  contact_id       uuid,
  party_id         uuid,
  authority_id     uuid,
  channel_id       uuid,
  use_id           uuid,
  artifact         integer,
  screening_id     uuid,
  ruling_at        bigint,
  evidence_format  integer,
  manifest_hash    text,
  endpoint_hash    text,
  destination_hash text,
  evidence_hash    text,
  unique (job_id, part_id, id),
  unique (id, action_hash, class),
  unique (id, action_hash, class, handler),
  unique (id, job_id, artifact, manifest_hash, action_hash, class),
  unique (id, job_id, part_id, artifact, manifest_hash, action_hash),
  unique nulls not distinct (effect, line, previous),
  unique (effect, line, id),
  foreign key (effect, line, previous) references os.action_requests (effect, line, id) on delete restrict,
  foreign key (effect, rule_revision, class) references os.action_rules (effect, revision, class) on delete restrict,
  foreign key (job_id, part_id, run_id) references os.runs (job_id, part_id, id) on delete restrict,
  foreign key (company_id, job_id) references os.jobs (company_id, id) on delete restrict,
  foreign key (job_id, client_id) references os.jobs (id, client_id) on delete restrict,
  foreign key (job_id, deal_id) references os.job_births (job_id, deal_id) on delete restrict,
  foreign key (company_id, use_id) references os.channel_uses (company_id, id) on delete restrict,
  foreign key (use_id, channel_id) references os.channel_uses (id, channel_id) on delete restrict,
  foreign key (authority_id, client_id) references os.contact_authorities (id, relationship_id) on delete restrict,
  foreign key (authority_id, contact_id, party_id)
    references os.contact_authorities (id, contact_id, party_id) on delete restrict,
  foreign key (job_id, artifact, manifest_hash) references os.artifacts (job_id, number, hash) on delete restrict,
  foreign key (screening_id, job_id, artifact, manifest_hash, ruling_at)
    references os.screenings (id, job_id, artifact, manifest_hash, ruling_at) on delete restrict,
  foreign key (job_id, part_id, run_id, slice_id)
    references os.desk_reads (job_id, part_id, run_id, id) on delete restrict,
  check (id is distinct from previous),
  check (handler = 'test'),
  constraint action_requests_line_check check (
    (effect = 'delivery' and line = job_id and class = 'gated' and outbox_id is null) or
    (effect = 'probe' and line = part_id and class = 'autonomous' and outbox_id is not distinct from id)),
  constraint action_requests_payload_check check (
    num_nonnulls(purpose,client_id,deal_id,contact_id,party_id,authority_id,channel_id,use_id,artifact,
                 screening_id,ruling_at,evidence_format,manifest_hash,endpoint_hash,destination_hash,evidence_hash)
      = case when effect = 'delivery' then 16 else 0 end),
  constraint action_requests_delivery_check check (effect <> 'delivery' or (
    purpose in ('sample','final') and evidence_format = 1 and
    manifest_hash collate "C" ~ '^[0-9a-f]{64}$' and endpoint_hash collate "C" ~ '^[0-9a-f]{64}$' and
    destination_hash collate "C" ~ '^[0-9a-f]{64}$' and evidence_hash collate "C" ~ '^[0-9a-f]{64}$') is true)
);
comment on table os.action_requests is 'a frozen proposal and its review evidence, in predecessor order on one line';
create index action_requests_job_idx on os.action_requests (job_id, number);
create index action_requests_part_idx on os.action_requests (part_id, number);
create index action_requests_version_idx on os.action_requests (job_id, artifact, manifest_hash, contact_id);
create index action_requests_destination_idx on os.action_requests (job_id, artifact, manifest_hash, destination_hash);
create index action_requests_delivery_idx on os.action_requests (job_id, number) where effect = 'delivery';

-- A self-reference at the end of the statement alone would allow a forward link.
create or replace function os.fn_action_previous() returns pg_catalog.trigger
  language plpgsql security definer set search_path = pg_catalog, pg_temp
as $guard$
begin
  if TG_WHEN <> 'BEFORE' or TG_LEVEL <> 'ROW' or TG_OP <> 'INSERT' or
     TG_RELID <> 'os.action_requests'::pg_catalog.regclass then
    raise exception 'os.fn_action_previous: check a request before insertion'
      using errcode = 'trigger_protocol_violated';
  end if;
  if new.previous is not null and not exists (
    select from os.action_requests r
     where r.id = new.previous and r.number < new.number
  ) then
    raise exception 'os.fn_action_previous: a predecessor must already stand with an earlier number'
      using errcode = 'check_violation', table = TG_TABLE_NAME;
  end if;
  return new;
end
$guard$;
revoke all on function os.fn_action_previous() from public;
comment on function os.fn_action_previous() is 'guard: a request may name only a predecessor already written';

create trigger action_requests_previous before insert on os.action_requests
  for each row execute function os.fn_action_previous();
alter table os.action_requests enable always trigger action_requests_previous;

-- The reverse references at commit bind a yes and every autonomous
-- request to their own queue entries, while allowing the writer's order.
alter table os.events add constraint events_job_number_key unique (job_id, id);
create table os.releases (
  request_id    uuid primary key,
  job_id        uuid not null,
  artifact      integer not null,
  manifest_hash text not null,
  action_hash   text not null,
  class         text not null check (class = 'gated'),
  approved      boolean not null,
  decided_by    uuid not null references os.principals (id) on delete restrict,
  decided_at    timestamptz not null check (isfinite(decided_at)),
  words         text,
  event_id      bigint not null unique,
  entry         integer not null,
  outbox_id     uuid,
  unique (request_id, approved),
  unique (job_id, entry),
  foreign key (job_id, event_id) references os.events (job_id, id) on delete restrict,
  foreign key (job_id, entry) references os.desk_entries (job_id, number) on delete restrict deferrable initially deferred,
  foreign key (job_id, artifact, manifest_hash) references os.artifacts (job_id, number, hash) on delete restrict,
  foreign key (request_id, job_id, artifact, manifest_hash, action_hash, class)
    references os.action_requests (id, job_id, artifact, manifest_hash, action_hash, class) on delete restrict,
  constraint releases_outbox_check check (outbox_id is not distinct from case when approved then request_id end),
  constraint releases_words_check check (
    (approved or words is not null) and
    (words is null or (char_length(words) between 1 and 1000 and
      words collate "C" !~ E'[\\U000e0000-\\U000e007f]' and
      words collate "C" ~ E'[^\\u0001-\\u001f\\u007f-\\u009f\\u2028\\u2029\\u0020\\u00a0\\u00ad\\u061c\\u1680\\u180e\\u2000-\\u200f\\u202a-\\u202f\\u205f-\\u206f\\u3000\\ufeff]')))
);
comment on table os.releases is 'the single signed decision and the event and desk entry that carry it';

create table os.outbox (
  request_id  uuid primary key,
  number      bigint generated always as identity unique,
  action_hash text not null,
  class       text not null,
  handler     text not null,
  release_id  uuid,
  approved    boolean,
  queued_at   timestamptz not null check (isfinite(queued_at)),
  unique (request_id, action_hash, class),
  foreign key (request_id, action_hash, class, handler)
    references os.action_requests (id, action_hash, class, handler) on delete restrict,
  foreign key (release_id, approved) references os.releases (request_id, approved) on delete restrict,
  constraint outbox_release_check check (
    (class = 'gated' and release_id is not distinct from request_id and approved is true) or
    (class = 'autonomous' and release_id is null and approved is null))
);
comment on table os.outbox is 'one authorized item per request, independent of its later execution';
alter table os.action_requests add constraint action_requests_outbox_fkey
  foreign key (outbox_id) references os.outbox (request_id) on delete restrict deferrable initially deferred;
alter table os.releases add constraint releases_outbox_fkey
  foreign key (outbox_id) references os.outbox (request_id) on delete restrict deferrable initially deferred;

create table os.action_voids (
  request_id uuid primary key references os.action_requests (id) on delete restrict,
  reason     text not null check (reason in ('version','check','choice','screen','desk','authority','job')),
  actor_id   uuid not null references os.principals (id) on delete restrict,
  voided_at  timestamptz not null check (isfinite(voided_at))
);
comment on table os.action_voids is 'the first permanent loss of eligibility, preserving any decision and queue entry';

create table os.delivery_receipts (
  request_id    uuid primary key,
  receipt_id    uuid not null unique,
  job_id        uuid not null,
  part_id       uuid not null,
  artifact      integer not null,
  manifest_hash text not null,
  action_hash   text not null,
  class         text not null check (class = 'gated'),
  sent_at       timestamptz not null check (isfinite(sent_at)),
  unique (request_id, job_id),
  unique (request_id, job_id, part_id),
  unique (request_id, job_id, artifact, manifest_hash),
  foreign key (request_id, action_hash, class)
    references os.outbox (request_id, action_hash, class) on delete restrict,
  foreign key (request_id, job_id, part_id, artifact, manifest_hash, action_hash)
    references os.action_requests (id, job_id, part_id, artifact, manifest_hash, action_hash) on delete restrict
);
comment on table os.delivery_receipts is 'confirmation of the actual sending of one released version';
create index delivery_receipts_job_idx on os.delivery_receipts (job_id, part_id);

-- The request lock sequences the two mutually exclusive inserts. A receipt
-- cannot outrun a concurrent void even before the receiver has its own door.
create or replace function os.fn_delivery_outcome() returns pg_catalog.trigger
  language plpgsql security definer set search_path = pg_catalog, pg_temp
as $guard$
declare
  conflict_found pg_catalog.bool;
begin
  if TG_WHEN <> 'BEFORE' or TG_LEVEL <> 'ROW' or TG_OP <> 'INSERT' or
     TG_RELID not in ('os.action_voids'::pg_catalog.regclass, 'os.delivery_receipts'::pg_catalog.regclass) then
    raise exception 'os.fn_delivery_outcome: check an outcome before insertion'
      using errcode = 'trigger_protocol_violated';
  end if;
  perform from os.action_requests r where r.id = new.request_id for no key update;
  if TG_RELID = 'os.delivery_receipts'::pg_catalog.regclass then
    conflict_found := exists (select from os.action_voids v where v.request_id = new.request_id);
  else
    conflict_found := exists (select from os.delivery_receipts r where r.request_id = new.request_id);
  end if;
  if conflict_found then
    raise exception 'os.fn_delivery_outcome: a void and a receipt cannot stand for the same request'
      using errcode = 'restrict_violation';
  end if;
  return new;
end
$guard$;
revoke all on function os.fn_delivery_outcome() from public;
comment on function os.fn_delivery_outcome() is 'guard: voiding a request and confirming receipt exclude one another';

create trigger delivery_receipts_outcome before insert on os.delivery_receipts
  for each row execute function os.fn_delivery_outcome();
alter table os.delivery_receipts enable always trigger delivery_receipts_outcome;
create trigger action_voids_outcome before insert on os.action_voids
  for each row execute function os.fn_delivery_outcome();
alter table os.action_voids enable always trigger action_voids_outcome;

alter table os.parts
  add column request_id uuid,
  add constraint parts_request_fkey foreign key (job_id, id, request_id)
    references os.action_requests (job_id, part_id, id) on delete restrict,
  add constraint parts_request_check check (request_id is null or status in ('waiting','blocked'));
create index parts_request_idx on os.parts (request_id) where request_id is not null;

alter table os.runs
  drop constraint runs_outcome_check,
  add constraint runs_outcome_check check ((ended_at is null) = (outcome is null) and
    outcome in ('done','failed','broken','lost','outage','withdrawn','job_ended','paused'));
create index runs_job_open_idx on os.runs (job_id) where ended_at is null;

alter table os.asks
  add column sending uuid unique,
  add constraint asks_sending_check check ((kind = 'approval') = (sending is not null)),
  add constraint asks_sending_fkey foreign key (sending, job_id, part_id)
    references os.delivery_receipts (request_id, job_id, part_id) on delete restrict,
  add constraint asks_answer_key unique (id, job_id, part_id, sending);
alter table os.approvals
  add column received_at timestamptz not null,
  drop constraint approvals_times_check,
  add constraint approvals_times_check check (
    isfinite(said_at) and isfinite(received_at) and isfinite(given_at)
    and said_at <= received_at and received_at <= given_at),
  add constraint approvals_correction_key unique (ask_id, job_id, artifact, deal_id),
  add constraint approvals_completion_key unique (ask_id, job_id, approved);

-- A profile pins an installed trial. The approved scope of a commission
-- belongs to its deal. A native job keeps the nominated recipient instead.
create table os.completion_profiles (
  id             uuid primary key,
  company_id     uuid not null references os.companies (id) on delete restrict,
  job_type_id    uuid not null,
  book_id        uuid not null,
  trial          text not null check (trial in ('site','client_program','internal_program')),
  required_rules text[] not null,
  check_rules    text[] not null,
  choice         boolean not null,
  acceptance     boolean not null,
  final          boolean not null,
  settlement     text not null,
  recipient_id   uuid references os.principals (id) on delete restrict,
  seat_role_id   uuid references os.seat_roles (id) on delete restrict,
  purpose        text,
  unique (company_id, job_type_id, book_id),
  unique (id, company_id, job_type_id, book_id),
  unique (id, recipient_id),
  foreign key (book_id, job_type_id) references os.books (id, job_type_id) on delete restrict,
  constraint completion_profiles_rules_check check (
    cardinality(check_rules) > 0 and array_ndims(check_rules) = 1 and array_ndims(required_rules) = 1
    and array_position(check_rules, null) is null and array_position(required_rules, null) is null
    and check_rules <@ required_rules),
  constraint completion_profiles_scope_check check (
    choice = (trial = 'site') and acceptance = (trial <> 'internal_program') and
    case when trial = 'internal_program' then
      not final and settlement = 'use' and recipient_id is not null and seat_role_id is not null and
      purpose is not null and char_length(purpose) between 1 and 1000
    else
      (not final or trial = 'site') and settlement = case when final then 'receipt' else 'acceptance' end and
      recipient_id is null and seat_role_id is null and purpose is null
    end)
);
comment on table os.completion_profiles is 'the obligations of one company, type and book for the configured trial';

create table os.commission_terms (
  deal_id     uuid not null references os.deals (id) on delete restrict,
  profile_id  uuid not null references os.completion_profiles (id) on delete restrict,
  output      text not null check (char_length(output) between 1 and 1000),
  check_rules text[] not null,
  corrections boolean not null,
  primary key (deal_id, profile_id)
);
comment on table os.commission_terms is 'the commissioned output, checks and correction right agreed for this deal';

alter table os.jobs add constraint jobs_terms_key unique (id, company_id, job_type_id, book_id, own);
create table os.job_completion_terms (
  job_id      uuid primary key references os.job_births (job_id) on delete restrict,
  profile_id  uuid,
  company_id  uuid not null,
  job_type_id uuid not null,
  book_id     uuid,
  client_id   uuid,
  deal_id     uuid,
  own         boolean generated always as (client_id is null) stored,
  unique (job_id, profile_id),
  check (profile_id is null or book_id is not null),
  foreign key (company_id, job_id) references os.jobs (company_id, id) on delete restrict,
  foreign key (job_id, own) references os.jobs (id, own) on delete restrict,
  foreign key (job_id, company_id, job_type_id, book_id, own)
    references os.jobs (id, company_id, job_type_id, book_id, own) on delete restrict,
  foreign key (job_id, client_id) references os.jobs (id, client_id) on delete restrict,
  foreign key (job_id, deal_id) references os.job_births (job_id, deal_id) on delete restrict,
  foreign key (profile_id, company_id, job_type_id, book_id)
    references os.completion_profiles (id, company_id, job_type_id, book_id) on delete restrict,
  foreign key (deal_id, profile_id) references os.commission_terms (deal_id, profile_id) on delete restrict,
  check ((client_id is null) = (deal_id is null))
);
comment on table os.job_completion_terms is 'birth obligations by immutable references, a null profile means unconfigured';

-- A reply can arrive before there is a question, even before release.
-- A reader binding is optional and when present names exactly one part.
alter table os.action_requests add constraint action_requests_hold_key unique (id, job_id);
alter table os.asks add constraint asks_reply_key unique (id, job_id, sending);
alter table os.parts add constraint parts_reader_key unique (job_id, id, seat_role_id);

create table os.reply_holds (
  source_id      uuid not null references os.message_sources (id) on delete restrict,
  source_key     text not null check (octet_length(source_key) between 1 and 1000),
  digest         text not null check (digest collate "C" ~ '^[0-9a-f]{64}$'),
  received_at    timestamptz not null check (isfinite(received_at)),
  job_id         uuid not null,
  client_id      uuid not null,
  deal_id        uuid not null,
  sending        uuid,
  ask_id         uuid,
  reader_part_id uuid unique,
  seat_role_id   uuid,
  reader_id      uuid references os.principals (id) on delete restrict,
  primary key (source_id, source_key),
  unique (source_id, source_key, job_id, digest, received_at),
  foreign key (job_id, client_id) references os.jobs (id, client_id) on delete restrict,
  foreign key (job_id, deal_id) references os.job_births (job_id, deal_id) on delete restrict,
  foreign key (sending, job_id) references os.action_requests (id, job_id) on delete restrict,
  foreign key (ask_id, job_id, sending) references os.asks (id, job_id, sending) on delete restrict,
  foreign key (job_id, reader_part_id, seat_role_id) references os.parts (job_id, id, seat_role_id) on delete restrict,
  check (ask_id is null or sending is not null),
  check (num_nonnulls(reader_part_id, seat_role_id, reader_id) in (0,3))
);
comment on table os.reply_holds is 'a potential reply awaiting interpretation, including one before its question';
create index reply_holds_job_idx on os.reply_holds (job_id, source_id, source_key);

create table os.reply_dispositions (
  source_id  uuid not null,
  source_key text not null,
  kind       text not null check (kind in ('unrelated','correction','late','acceptance','refusal','quarantine')),
  evidence   text not null check (evidence collate "C" ~ '^[0-9a-f]{64}$'),
  reader_id  uuid not null references os.principals (id) on delete restrict,
  decided_at timestamptz not null check (isfinite(decided_at)),
  primary key (source_id, source_key),
  unique (source_id, source_key, kind),
  foreign key (source_id, source_key) references os.reply_holds (source_id, source_key) on delete restrict
);
comment on table os.reply_dispositions is 'the single resolution and supporting evidence of a retained reply';

create table os.job_corrections (
  id           uuid primary key,
  job_id       uuid not null,
  part_id      uuid not null,
  ask_id       uuid not null,
  sending      uuid not null,
  artifact     integer not null,
  deal_id      uuid not null,
  words        text not null check (char_length(words) between 1 and 4000),
  source_id    uuid not null,
  use_id       uuid not null references os.channel_uses (id) on delete restrict,
  authority_id uuid not null references os.contact_authorities (id) on delete restrict,
  source_key   text not null,
  digest       text not null,
  said_at      timestamptz not null,
  received_at  timestamptz not null,
  disposition  text generated always as ('correction'::text) stored,
  unique (source_id, source_key),
  unique (job_id, id),
  foreign key (source_id, source_key, job_id, digest, received_at)
    references os.reply_holds (source_id, source_key, job_id, digest, received_at) on delete restrict,
  foreign key (source_id, source_key, disposition)
    references os.reply_dispositions (source_id, source_key, kind) on delete restrict deferrable initially deferred,
  foreign key (ask_id, job_id, part_id, sending)
    references os.asks (id, job_id, part_id, sending) on delete restrict,
  foreign key (ask_id, job_id, artifact, deal_id)
    references os.approvals (ask_id, job_id, artifact, deal_id) on delete restrict,
  check (isfinite(said_at) and isfinite(received_at) and said_at <= received_at)
);
comment on table os.job_corrections is 'one covered change per verified message, preserving any earlier answer';
create index job_corrections_gate_idx on os.job_corrections (job_id, part_id, sending);

create table os.correction_returns (
  correction_id uuid primary key,
  job_id        uuid not null,
  event_id      bigint not null,
  foreign key (job_id, correction_id) references os.job_corrections (job_id, id) on delete restrict,
  foreign key (job_id, event_id) references os.events (job_id, id) on delete restrict
);
comment on table os.correction_returns is 'the gate reset or existing ready event for a particular correction';

create table os.correction_inputs (
  job_id        uuid not null,
  spec          integer not null,
  correction_id uuid not null,
  primary key (job_id, spec, correction_id),
  foreign key (job_id, spec) references os.desk_entries (job_id, number) on delete restrict,
  foreign key (job_id, correction_id) references os.job_corrections (job_id, id) on delete restrict
);
comment on table os.correction_inputs is 'changes addressed by a particular revision of the producer instructions';
create index correction_inputs_change_idx on os.correction_inputs (job_id, correction_id, spec);

-- Cases are fixed before the run. The report stores the bytes actually
-- compared. Keys bind their digests without indexing the full byte strings.
create table os.program_cases (
  id            uuid primary key,
  profile_id    uuid not null references os.completion_profiles (id) on delete restrict,
  purpose       text not null check (purpose in ('check','use')),
  instructions  text not null check (char_length(instructions) between 1 and 8000),
  recipient_id  uuid,
  tool_id       uuid not null references os.tools (id) on delete restrict,
  fixture       bytea not null check (octet_length(fixture) <= 1048576),
  expected      bytea not null check (octet_length(expected) <= 1048576),
  fixture_hash  text generated always as (encode(sha256(fixture), 'hex')) stored,
  expected_hash text generated always as (encode(sha256(expected), 'hex')) stored,
  unique (id, purpose),
  unique (id, tool_id, fixture_hash, expected_hash),
  foreign key (profile_id, recipient_id) references os.completion_profiles (id, recipient_id) on delete restrict,
  check ((purpose = 'use') = (recipient_id is not null))
);
comment on table os.program_cases is 'the trusted fixture and expected report for a revision and a purpose';
create index program_cases_profile_idx on os.program_cases (profile_id, purpose);

create table os.program_inputs (
  job_id  uuid not null,
  spec    integer not null,
  purpose text not null,
  case_id uuid not null,
  primary key (job_id, spec, purpose),
  unique (job_id, spec, purpose, case_id),
  foreign key (job_id, spec) references os.desk_entries (job_id, number) on delete restrict,
  foreign key (case_id, purpose) references os.program_cases (id, purpose) on delete restrict
);
comment on table os.program_inputs is 'the case bound to a producer specification for checking or use';

alter table os.tool_calls add constraint tool_calls_report_key unique (id, run_id, job_id, artifact, tool_id);
create table os.program_executions (
  job_id        uuid not null,
  part_id       uuid not null,
  run_id        uuid not null,
  call_id       uuid primary key,
  case_id       uuid not null,
  spec          integer not null,
  purpose       text not null,
  tool_id       uuid not null,
  actor_id      uuid not null references os.principals (id) on delete restrict,
  artifact      integer not null,
  manifest_hash text not null,
  fixture       bytea not null,
  expected      bytea not null,
  actual        bytea not null check (octet_length(actual) <= 1048576),
  fixture_hash  text not null check (fixture_hash = encode(sha256(fixture), 'hex')),
  expected_hash text not null check (expected_hash = encode(sha256(expected), 'hex')),
  actual_hash   text not null check (actual_hash = encode(sha256(actual), 'hex')),
  matched       boolean not null check (matched = (expected = actual)),
  reported_at   timestamptz not null check (isfinite(reported_at)),
  unique (job_id, artifact, manifest_hash, call_id, purpose, matched),
  foreign key (job_id, part_id, run_id) references os.runs (job_id, part_id, id) on delete restrict,
  foreign key (job_id, artifact, manifest_hash) references os.artifacts (job_id, number, hash) on delete restrict,
  foreign key (job_id, spec, purpose, case_id)
    references os.program_inputs (job_id, spec, purpose, case_id) on delete restrict,
  foreign key (call_id, run_id, job_id, artifact, tool_id)
    references os.tool_calls (id, run_id, job_id, artifact, tool_id) on delete restrict,
  foreign key (case_id, tool_id, fixture_hash, expected_hash)
    references os.program_cases (id, tool_id, fixture_hash, expected_hash) on delete restrict
);
comment on table os.program_executions is 'the trusted report of a specific measured call and the exact comparison';
create index program_executions_run_idx on os.program_executions (run_id, artifact);

create table os.job_completions (
  job_id        uuid primary key references os.job_completion_terms (job_id) on delete restrict,
  company_id    uuid not null,
  artifact      integer not null,
  manifest_hash text not null,
  kind          text not null check (kind in ('acceptance','receipt','use')),
  sending       uuid,
  ask_id        uuid,
  check_call    uuid,
  use_call      uuid,
  actor_id      uuid not null references os.principals (id) on delete restrict,
  completed_at  timestamptz not null check (isfinite(completed_at)),
  positive      boolean generated always as (true) stored,
  check_purpose text generated always as ('check'::text) stored,
  use_purpose   text generated always as ('use'::text) stored,
  foreign key (company_id, job_id) references os.jobs (company_id, id) on delete restrict,
  foreign key (job_id, artifact, manifest_hash) references os.artifacts (job_id, number, hash) on delete restrict,
  foreign key (sending, job_id, artifact, manifest_hash)
    references os.delivery_receipts (request_id, job_id, artifact, manifest_hash) on delete restrict,
  foreign key (ask_id, job_id, positive) references os.approvals (ask_id, job_id, approved) on delete restrict,
  foreign key (job_id, artifact, manifest_hash, check_call, check_purpose, positive)
    references os.program_executions (job_id, artifact, manifest_hash, call_id, purpose, matched) on delete restrict,
  foreign key (job_id, artifact, manifest_hash, use_call, use_purpose, positive)
    references os.program_executions (job_id, artifact, manifest_hash, call_id, purpose, matched) on delete restrict,
  constraint job_completions_evidence_check check (
    case kind
      when 'use' then sending is null and ask_id is null and check_call is not null and use_call is not null
      when 'acceptance' then sending is not null and ask_id is not null and use_call is null
      when 'receipt' then sending is not null and use_call is null
    end)
);
comment on table os.job_completions is 'the exact client or internal proof of one completed job';
-- A move carries this transaction's event. A pause and a final submission
-- also carry its new request. Closure requires the proof written alongside it.
create or replace function os.fn_moved() returns pg_catalog.trigger
  language plpgsql security definer set search_path = pg_catalog, pg_temp
as $guard$
declare
  job_id_expected  pg_catalog.uuid;
  part_id_expected pg_catalog.uuid;
  wait_before      pg_catalog.text;
  wait_now         pg_catalog.text;
  prior_request    pg_catalog.uuid;
  next_request     pg_catalog.uuid;
  final_submission pg_catalog.bool := false;
  movement         pg_catalog.record;
  proof            pg_catalog.xid;
  witnesses        pg_catalog.xid[];
  inserted_by      pg_catalog.xid;
  top_id           pg_catalog.numeric;
  distance         pg_catalog.numeric;
begin
  if TG_WHEN <> 'AFTER' or TG_LEVEL <> 'ROW' or TG_OP not in ('INSERT', 'UPDATE') or TG_NARGS <> 2 then
    raise exception 'os.fn_moved: the trigger % on %.% must run after each insert or update and name the family and first status',
      TG_NAME, TG_TABLE_SCHEMA, TG_TABLE_NAME using errcode = 'trigger_protocol_violated';
  end if;
  if TG_ARGV[0] = 'job' then
    job_id_expected := new.id;
    wait_now := new.waits_on;
  else
    job_id_expected := new.job_id;
    part_id_expected := new.id;
    next_request := new.request_id;
    final_submission := new.status = 'done' and new.rule is not distinct from 'delivery.final';
  end if;
  if TG_OP = 'INSERT' then
    if new.status is distinct from TG_ARGV[1] or new.status_event_id is not null or next_request is not null then
      raise exception 'os.fn_moved: a row of %.% starts in its first status with no move', TG_TABLE_SCHEMA, TG_TABLE_NAME
        using errcode = 'restrict_violation';
    end if;
    return null;
  end if;
  if TG_ARGV[0] = 'job' then
    wait_before := old.waits_on;
  else
    prior_request := old.request_id;
  end if;
  if new.status = old.status and new.status_event_id is not distinct from old.status_event_id
     and wait_now is not distinct from wait_before and next_request is not distinct from prior_request then
    return null;
  end if;

  select e.xmin as writer, e.payload, e.run_id, e.actor_id into movement
    from os.events e
   where new.status <> old.status and e.id = new.status_event_id
     and (old.status_event_id is null or e.id > old.status_event_id)
     and e.type = TG_ARGV[0] || '.' || new.status
     and e.job_id = job_id_expected and e.part_id is not distinct from part_id_expected
     and e.payload ->> 'from' = old.status
     and e.happened_at >= pg_catalog.transaction_timestamp() - '24 hours'::pg_catalog.interval
     and (TG_ARGV[0] <> 'job' or
          (wait_now is null and not (e.payload ? 'on')) or e.payload ->> 'on' = wait_now);
  if not found then
    raise exception 'os.fn_moved: a change to %.% must name the event of this move in this transaction', TG_TABLE_SCHEMA, TG_TABLE_NAME
      using errcode = 'restrict_violation';
  end if;
  witnesses := array[movement.writer];

  if wait_now = 'ruling' then
    if not exists (
      select from os.screenings s
       where s.job_id = job_id_expected and s.answer = 'asked'
         and s.id::pg_catalog.text = movement.payload ->> 'screening'
         and s.subject = movement.payload ->> 'subject'
         and not exists (select from os.screening_answers a where a.screening_id = s.id)
    ) then
      raise exception 'os.fn_moved: os.jobs must name the open screening and its subject' using errcode = 'restrict_violation';
    end if;
  elsif wait_now = 'release' then
    select r.xmin into proof from os.action_requests r
     where r.job_id = job_id_expected and r.effect = 'delivery' and r.run_id = movement.run_id
       and r.id::pg_catalog.text = movement.payload ->> 'request'
       and r.requested_by = movement.actor_id and old.status = 'working'
       and not exists (select from os.action_requests n where n.effect = r.effect and n.line = r.line and n.previous = r.id)
       and not exists (select from os.releases a where a.request_id = r.id)
       and not exists (select from os.action_voids v where v.request_id = r.id);
    witnesses := pg_catalog.array_append(witnesses, proof);
  elsif TG_ARGV[0] = 'job' and new.status in ('delivered','closed') then
    select c.xmin into proof from os.job_completions c
     where c.job_id = job_id_expected and c.actor_id = movement.actor_id
       and c.completed_at >= pg_catalog.transaction_timestamp() - '24 hours'::pg_catalog.interval
       and ((c.kind = 'use' and new.own and old.status = 'working' and new.status = 'closed') or
            (c.kind <> 'use' and not new.own and
             ((old.status = 'working' and new.status = 'delivered') or
              (old.status = 'delivered' and new.status = 'closed'))));
    witnesses := pg_catalog.array_append(witnesses, proof);
  elsif prior_request is not null then
    -- Waiting survives a propagated block. Repair returns to waiting,
    -- and only the move out of waiting to ready can remove the pointer.
    if movement.payload ->> 'request' is distinct from prior_request::pg_catalog.text or not (
      (next_request is not distinct from prior_request and
       ((old.status = 'waiting' and new.status = 'blocked') or (old.status = 'blocked' and new.status = 'waiting'))) or
      (next_request is null and old.status = 'waiting' and new.status = 'ready')
    ) then
      raise exception 'os.fn_moved: os.parts must preserve the identity of a waiting request'
        using errcode = 'restrict_violation';
    end if;
  elsif next_request is not null or final_submission then
    select r.xmin into proof from os.action_requests r join os.runs u on u.id = r.run_id
     where r.job_id = job_id_expected and r.part_id = part_id_expected and r.run_id = movement.run_id
       and r.requested_by = movement.actor_id and r.id::pg_catalog.text = movement.payload ->> 'request'
       and old.status = 'working' and (
         (r.purpose = 'sample' and r.id = next_request and new.status = 'waiting' and u.outcome = 'paused') or
         (r.purpose = 'final' and final_submission and u.outcome = 'done'));
    witnesses := pg_catalog.array_append(witnesses, proof);
  end if;

  -- xmin has only the low 32 bits. Count forward from our full number to include children even
  -- across a wrap. The other half of the circle is older, never a child of this transaction.
  top_id := pg_catalog.pg_current_xact_id()::pg_catalog.text::pg_catalog.numeric;
  foreach inserted_by in array witnesses loop
    distance := pg_catalog.mod(inserted_by::pg_catalog.text::pg_catalog.numeric
                               - pg_catalog.mod(top_id, 4294967296) + 4294967296, 4294967296);
    if distance is null or distance >= 2147483648 or
       pg_catalog.pg_xact_status((top_id + distance)::pg_catalog.text::pg_catalog.xid8) is distinct from 'in progress' then
      raise exception 'os.fn_moved: a change to %.% must name the event and evidence of this move in this transaction',
        TG_TABLE_SCHEMA, TG_TABLE_NAME using errcode = 'restrict_violation';
    end if;
  end loop;
  return null;
end
$guard$;
revoke all on function os.fn_moved() from public;
comment on function os.fn_moved() is 'guard: bind each movement to its own event, request and completion evidence';

-- No standing client trial can have the mandatory delivery reader:
-- it would have collided with a reserved rule above. A compatible job
-- must already have the complete internal graph and assignment. Never
-- infer a profile from a type name or from the absence of a client.
do $upgrade$
declare
  reviewed_mappings jsonb := '[]'::jsonb;
  input_count bigint;
begin
  -- reviewed completion mappings

  if exists (
    with live as (
      select id from os.jobs where status in ('received','routed','working','waiting')
    ), reviewed as (
      select job_id, profile_id, count(*) over (partition by job_id) as copies
        from jsonb_to_recordset(reviewed_mappings) as m(job_id uuid, profile_id uuid)
    )
    select from live j full join reviewed m on m.job_id = j.id
     where j.id is null or m.profile_id is null or m.copies <> 1
  ) then
    raise exception '0023: completion mapping' using errcode = 'object_not_in_prerequisite_state';
  end if;

  -- Judge the persisted graph itself. The type may have changed since
  -- birth. A matching name on a different seat or with a missing edge
  -- does not establish that the commissioned checks can be performed.
  if exists (
    select from jsonb_to_recordset(reviewed_mappings) as m(job_id uuid, profile_id uuid)
     where not exists (
       select from os.jobs j
       join os.job_births b on b.job_id = j.id
       join os.completion_profiles p on p.company_id = j.company_id and p.job_type_id = j.job_type_id
                                   and p.book_id = j.book_id and p.id = m.profile_id
       join os.principals recipient on recipient.id = p.recipient_id
       join os.agents a on a.id = recipient.agent_id and a.seat_role_id = p.seat_role_id and a.status = 'active'
       join os.parts maker on maker.job_id = j.id and maker.rule = 'program.build' and maker.kind = 'work'
       join os.parts test on test.job_id = j.id and test.rule = 'program.check' and test.kind = 'check'
       join os.parts consumer on consumer.job_id = j.id and consumer.rule = 'program.use' and consumer.kind = 'check'
      where j.id = m.job_id and j.own and b.deal_id is null and p.trial = 'internal_program'
        and p.required_rules @> array['halal.screen','program.build','program.check','program.use']
        and p.check_rules = array['program.check']
        and (select count(*) from os.parts t where t.job_id = j.id and t.rule in ('program.build','program.check','program.use')) = 3
        and not exists (select from os.parts t where t.job_id = j.id and t.rule in ('ceo.choice','client.approval'))
        and not exists (
          select from unnest(p.required_rules) required(rule) where not exists (
            select from os.parts t where t.job_id = j.id and t.rule = required.rule
              and t.origin = 'class' and t.mandatory and t.lane = 'seat'))
        and test.seat_role_id <> maker.seat_role_id and consumer.seat_role_id = p.seat_role_id
        and consumer.seat_role_id not in (maker.seat_role_id, test.seat_role_id)
        and (consumer.agent_id is null or consumer.agent_id = a.id)
        and exists (select from os.part_dependencies where part_id = test.id and needs_id = maker.id)
        and exists (select from os.part_dependencies where part_id = consumer.id and needs_id = maker.id)
        and exists (select from os.part_dependencies where part_id = consumer.id and needs_id = test.id)
        and exists (
          select from os.desk_entries terms where terms.job_id = j.id and terms.kind = 'terms'
            and terms.replaces is null and terms.body::jsonb ->> 'output' = p.purpose)
     )
  ) then
    raise exception '0023: completion mapping' using errcode = 'object_not_in_prerequisite_state';
  end if;

  insert into os.job_completion_terms (job_id, profile_id, company_id, job_type_id, book_id, client_id, deal_id)
  select j.id, m.profile_id, j.company_id, j.job_type_id, j.book_id, j.client_id, b.deal_id
    from jsonb_to_recordset(reviewed_mappings) as m(job_id uuid, profile_id uuid)
    join os.jobs j on j.id = m.job_id join os.job_births b on b.job_id = j.id;

  -- Bind only the producer's still-effective instructions, even if its
  -- maker has finished. Count competing cases before checking grants so
  -- a missing grant cannot turn ambiguous evidence into a unique match.
  with effective as (
    select t.job_id, t.profile_id, e.number, e.body, count(*) over (partition by t.job_id) as specs
      from os.job_completion_terms t
      join os.parts maker on maker.job_id = t.job_id and maker.rule = 'program.build'
      join os.desk_entries e on e.job_id = t.job_id and e.part_id = maker.id and e.kind = 'spec' and not e.closes
     where not exists (select from os.desk_entries newer where newer.job_id = e.job_id and newer.replaces = e.number)
  ), matches as (
    select s.job_id, s.number, c.purpose, c.id, c.tool_id,
           count(*) over (partition by s.job_id, c.purpose) as choices
      from effective s join os.program_cases c on c.profile_id = s.profile_id and c.instructions collate "C" = s.body
     where s.specs = 1
  )
  insert into os.program_inputs (job_id, spec, purpose, case_id)
  select m.job_id, m.number, m.purpose, m.id
    from matches m
    join os.parts reader on reader.job_id = m.job_id and reader.rule = 'program.' || m.purpose
    join os.seat_role_tools g on g.seat_role_id = reader.seat_role_id and g.tool_id = m.tool_id
   where m.choices = 1;
  get diagnostics input_count = row_count;
  -- Each job contributes at most one check and one use. The use case's
  -- composite key fixes its recipient to the reviewed profile.
  if input_count <> 2::bigint * jsonb_array_length(reviewed_mappings) then
    raise exception '0023: completion mapping' using errcode = 'object_not_in_prerequisite_state';
  end if;
end
$upgrade$;

-- Each fact has a single writer. Even its owner cannot revise history.
create trigger delivery_accounts_kept before update or delete or truncate on os.delivery_accounts
  for each statement execute function os.fn_keep();
alter table os.delivery_accounts enable always trigger delivery_accounts_kept;
create trigger delivery_reads_kept before update or delete or truncate on os.delivery_reads
  for each statement execute function os.fn_keep();
alter table os.delivery_reads enable always trigger delivery_reads_kept;
create trigger delivery_faults_kept before update or delete or truncate on os.delivery_faults
  for each statement execute function os.fn_keep();
alter table os.delivery_faults enable always trigger delivery_faults_kept;
create trigger action_rules_kept before update or delete or truncate on os.action_rules
  for each statement execute function os.fn_keep();
alter table os.action_rules enable always trigger action_rules_kept;
create trigger action_requests_kept before update or delete or truncate on os.action_requests
  for each statement execute function os.fn_keep();
alter table os.action_requests enable always trigger action_requests_kept;
create trigger releases_kept before update or delete or truncate on os.releases
  for each statement execute function os.fn_keep();
alter table os.releases enable always trigger releases_kept;
create trigger outbox_kept before update or delete or truncate on os.outbox
  for each statement execute function os.fn_keep();
alter table os.outbox enable always trigger outbox_kept;
create trigger action_voids_kept before update or delete or truncate on os.action_voids
  for each statement execute function os.fn_keep();
alter table os.action_voids enable always trigger action_voids_kept;
create trigger delivery_receipts_kept before update or delete or truncate on os.delivery_receipts
  for each statement execute function os.fn_keep();
alter table os.delivery_receipts enable always trigger delivery_receipts_kept;
create trigger completion_profiles_kept before update or delete or truncate on os.completion_profiles
  for each statement execute function os.fn_keep();
alter table os.completion_profiles enable always trigger completion_profiles_kept;
create trigger commission_terms_kept before update or delete or truncate on os.commission_terms
  for each statement execute function os.fn_keep();
alter table os.commission_terms enable always trigger commission_terms_kept;
create trigger job_completion_terms_kept before update or delete or truncate on os.job_completion_terms
  for each statement execute function os.fn_keep();
alter table os.job_completion_terms enable always trigger job_completion_terms_kept;
create trigger reply_holds_kept before update or delete or truncate on os.reply_holds
  for each statement execute function os.fn_keep();
alter table os.reply_holds enable always trigger reply_holds_kept;
create trigger reply_dispositions_kept before update or delete or truncate on os.reply_dispositions
  for each statement execute function os.fn_keep();
alter table os.reply_dispositions enable always trigger reply_dispositions_kept;
create trigger job_corrections_kept before update or delete or truncate on os.job_corrections
  for each statement execute function os.fn_keep();
alter table os.job_corrections enable always trigger job_corrections_kept;
create trigger correction_returns_kept before update or delete or truncate on os.correction_returns
  for each statement execute function os.fn_keep();
alter table os.correction_returns enable always trigger correction_returns_kept;
create trigger correction_inputs_kept before update or delete or truncate on os.correction_inputs
  for each statement execute function os.fn_keep();
alter table os.correction_inputs enable always trigger correction_inputs_kept;
create trigger program_cases_kept before update or delete or truncate on os.program_cases
  for each statement execute function os.fn_keep();
alter table os.program_cases enable always trigger program_cases_kept;
create trigger program_inputs_kept before update or delete or truncate on os.program_inputs
  for each statement execute function os.fn_keep();
alter table os.program_inputs enable always trigger program_inputs_kept;
create trigger program_executions_kept before update or delete or truncate on os.program_executions
  for each statement execute function os.fn_keep();
alter table os.program_executions enable always trigger program_executions_kept;
create trigger job_completions_kept before update or delete or truncate on os.job_completions
  for each statement execute function os.fn_keep();
alter table os.job_completions enable always trigger job_completions_kept;

-- The functions pass supplies only the replacement signatures.
drop function if exists os.rulings_read(uuid);
drop function if exists os.screen_report(uuid, text, bigint, text, text, text);
drop function if exists os.artifact_ask(uuid, text, text, integer[]);
drop function if exists os.fn_approval_give(uuid, integer, uuid, boolean, text, uuid, uuid, uuid, text, text, timestamptz);
drop function if exists os.desk_read(uuid, integer);
drop function if exists os.part_transition(uuid, text, uuid, uuid);
drop function if exists os.fn_run_over(uuid, text);

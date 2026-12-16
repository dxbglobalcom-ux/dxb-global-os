-- The words stay on the proposal, even after a decision. An entry names those same
-- words and takes the next version in one client's or one company's memory.
set local role os_owner;

create table os.memory_kinds (
  slug  pg_catalog.text primary key,
  about pg_catalog.text not null,
  front pg_catalog.bool not null,
  store pg_catalog.text not null,
  constraint memory_kinds_about_key unique (slug, about, front),
  constraint memory_kinds_slug_check check (slug collate pg_catalog."C" ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  constraint memory_kinds_about_check check (about in ('client', 'company')),
  constraint memory_kinds_front_check check (not front or about = 'client'),
  constraint memory_kinds_store_check check (store = 'plain')
);
comment on table os.memory_kinds is 'vocabulary: what may be remembered, where it belongs and what goes on the front of a client card';

create table os.memory_proposals (
  id          pg_catalog.uuid primary key,
  job_id      pg_catalog.uuid not null,
  part_id     pg_catalog.uuid not null,
  run_id      pg_catalog.uuid not null,
  request_id  pg_catalog.uuid not null,
  proposed_by pg_catalog.uuid not null,
  company_id  pg_catalog.uuid not null,
  client_id   pg_catalog.uuid,
  own         pg_catalog.bool generated always as (client_id is null) stored,
  about       pg_catalog.text generated always as (case when client_id is null then 'company' else 'client' end) stored,
  kind        pg_catalog.text not null,
  front       pg_catalog.bool not null,
  key         pg_catalog.text not null,
  base        pg_catalog.int4 not null,
  replaces    pg_catalog.int4 not null,
  withdraws   pg_catalog.bool not null,
  headline    pg_catalog.text not null,
  body        pg_catalog.text,
  origin      pg_catalog.text not null,
  evidence    pg_catalog.int4 not null,
  proposed_at pg_catalog.timestamptz not null,
  scope_id    pg_catalog.uuid generated always as (coalesce(client_id, company_id)) stored,
  constraint memory_proposals_request_key unique (job_id, request_id),
  constraint memory_proposals_proposer_key unique (id, proposed_by),
  constraint memory_proposals_place_key unique (id, company_id, scope_id, kind, key, base),
  constraint memory_proposals_client_key unique (id, client_id),
  constraint memory_proposals_run_fkey foreign key (job_id, part_id, run_id)
    references os.runs (job_id, part_id, id) on delete restrict,
  constraint memory_proposals_actor_fkey foreign key (proposed_by) references os.principals (id) on delete restrict,
  -- The client key alone would let a proposal leave out the client of its job.
  constraint memory_proposals_job_fkey foreign key (company_id, job_id)
    references os.jobs (company_id, id) on delete restrict,
  constraint memory_proposals_job_client_fkey foreign key (job_id, client_id)
    references os.jobs (id, client_id) on delete restrict,
  constraint memory_proposals_job_own_fkey foreign key (job_id, own)
    references os.jobs (id, own) on delete restrict,
  constraint memory_proposals_kind_fkey foreign key (kind, about, front)
    references os.memory_kinds (slug, about, front) on delete restrict,
  constraint memory_proposals_evidence_fkey foreign key (job_id, evidence)
    references os.desk_entries (job_id, number) on delete restrict,
  constraint memory_proposals_front_check check (
    not front or (key = 'main' and (body is null or pg_catalog.char_length(body) <= 1000))),
  constraint memory_proposals_key_check check (
    pg_catalog.char_length(key) between 1 and 64 and key collate pg_catalog."C" ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  constraint memory_proposals_base_check check (base >= 0),
  constraint memory_proposals_replaces_check check (replaces in (0, base)),
  constraint memory_proposals_withdraws_check check (not withdraws or base > 0),
  constraint memory_proposals_headline_check check (
    pg_catalog.char_length(headline) between 1 and 200 and
    headline collate pg_catalog."C" !~ E'[\\u0001-\\u001f\\u007f-\\u009f\\u2028\\u2029\\U000e0000-\\U000e007f]' and
    (pg_catalog.left(headline, 1) || pg_catalog.right(headline, 1)) collate pg_catalog."C" !~ E'[\\u0020\\u00a0\\u00ad\\u061c\\u1680\\u180e\\u2000-\\u200f\\u202a-\\u202f\\u205f-\\u206f\\u3000\\ufeff]'),
  constraint memory_proposals_body_check check (
    body is null or (not withdraws and pg_catalog.char_length(body) <= 4000 and
      body collate pg_catalog."C" !~ E'[\\U000e0000-\\U000e007f]' and
      body collate pg_catalog."C" ~ E'[^\\u0001-\\u001f\\u007f-\\u009f\\u2028\\u2029\\u0020\\u00a0\\u00ad\\u061c\\u1680\\u180e\\u2000-\\u200f\\u202a-\\u202f\\u205f-\\u206f\\u3000\\ufeff]')),
  constraint memory_proposals_origin_check check (origin in ('inside', 'outside')),
  constraint memory_proposals_time_check check (pg_catalog.isfinite(proposed_at))
);
comment on table os.memory_proposals is 'what a job offered to remember or withdraw and the entry on its desk that led to it';

create trigger memory_proposals_kept before update or delete or truncate on os.memory_proposals
  for each statement execute function os.fn_keep();
alter table os.memory_proposals enable always trigger memory_proposals_kept;

create table os.memory_decisions (
  proposal_id pg_catalog.uuid primary key,
  proposed_by pg_catalog.uuid not null,
  accepted    pg_catalog.bool not null,
  decided_by  pg_catalog.uuid not null,
  reason      pg_catalog.text,
  decided_at  pg_catalog.timestamptz not null,
  entry_id    pg_catalog.uuid generated always as (case when accepted then proposal_id end) stored,
  constraint memory_decisions_accepted_key unique (proposal_id, accepted),
  constraint memory_decisions_proposal_fkey foreign key (proposal_id, proposed_by)
    references os.memory_proposals (id, proposed_by) on delete restrict,
  constraint memory_decisions_actor_fkey foreign key (decided_by) references os.principals (id) on delete restrict,
  constraint memory_decisions_other_check check (decided_by <> proposed_by),
  constraint memory_decisions_reason_check check (
    (accepted or reason is not null) and
    (reason is null or (pg_catalog.char_length(reason) between 1 and 300 and
      reason collate pg_catalog."C" !~ E'[\\u0001-\\u001f\\u007f-\\u009f\\u2028\\u2029\\U000e0000-\\U000e007f]' and
      (pg_catalog.left(reason, 1) || pg_catalog.right(reason, 1)) collate pg_catalog."C" !~ E'[\\u0020\\u00a0\\u00ad\\u061c\\u1680\\u180e\\u2000-\\u200f\\u202a-\\u202f\\u205f-\\u206f\\u3000\\ufeff]'))),
  constraint memory_decisions_time_check check (pg_catalog.isfinite(decided_at))
);
comment on table os.memory_decisions is 'one answer per proposal, always from someone other than the proposer';

create trigger memory_decisions_kept before update or delete or truncate on os.memory_decisions
  for each statement execute function os.fn_keep();
alter table os.memory_decisions enable always trigger memory_decisions_kept;

-- The first version alone has no predecessor. Each later version must find
-- its own base under the same name, and only one can take the next number.
create table os.memory_entries (
  proposal_id pg_catalog.uuid primary key,
  accepted    pg_catalog.bool not null,
  company_id  pg_catalog.uuid not null,
  client_id   pg_catalog.uuid,
  scope_id    pg_catalog.uuid generated always as (coalesce(client_id, company_id)) stored,
  kind        pg_catalog.text not null,
  key         pg_catalog.text not null,
  base        pg_catalog.int4 not null,
  version     pg_catalog.int4 not null,
  before      pg_catalog.int4 generated always as (nullif(base, 0)) stored,
  constraint memory_entries_version_key unique (scope_id, kind, key, version),
  constraint memory_entries_decision_fkey foreign key (proposal_id, accepted)
    references os.memory_decisions (proposal_id, accepted) on delete restrict,
  constraint memory_entries_place_fkey foreign key (proposal_id, company_id, scope_id, kind, key, base)
    references os.memory_proposals (id, company_id, scope_id, kind, key, base) on delete restrict,
  constraint memory_entries_client_fkey foreign key (proposal_id, client_id)
    references os.memory_proposals (id, client_id) on delete restrict,
  constraint memory_entries_before_fkey foreign key (scope_id, kind, key, before)
    references os.memory_entries (scope_id, kind, key, version) on delete restrict,
  constraint memory_entries_accepted_check check (accepted),
  constraint memory_entries_version_check check (version = base::pg_catalog.int8 + 1)
);
comment on table os.memory_entries is 'the accepted versions under each name, including the ones that withdraw it';

-- The decision is written first. Only the return link waits until commit.
alter table os.memory_decisions add constraint memory_decisions_entry_fkey
  foreign key (entry_id) references os.memory_entries (proposal_id) on delete restrict deferrable initially deferred;

create trigger memory_entries_kept before update or delete or truncate on os.memory_entries
  for each statement execute function os.fn_keep();
alter table os.memory_entries enable always trigger memory_entries_kept;

create table os.memory_reads (
  id          pg_catalog.int8 generated always as identity primary key,
  job_id      pg_catalog.uuid not null,
  part_id     pg_catalog.uuid not null,
  run_id      pg_catalog.uuid not null,
  what        pg_catalog.text not null,
  proposal_id pg_catalog.uuid,
  entries     pg_catalog.int4 not null,
  characters  pg_catalog.int4 not null,
  read_at     pg_catalog.timestamptz not null,
  constraint memory_reads_run_fkey foreign key (job_id, part_id, run_id)
    references os.runs (job_id, part_id, id) on delete restrict,
  constraint memory_reads_entry_fkey foreign key (proposal_id)
    references os.memory_entries (proposal_id) on delete restrict,
  constraint memory_reads_what_check check (what in ('entry', 'list')),
  constraint memory_reads_shape_check check (
    (proposal_id is not null) = (what = 'entry') and characters >= 0 and
    case what when 'entry' then entries = 1 when 'list' then entries between 0 and 50 else false end),
  constraint memory_reads_time_check check (pg_catalog.isfinite(read_at))
);
comment on table os.memory_reads is 'what the recall door answered and how many characters it returned, even for an empty list';

create trigger memory_reads_kept before update or delete or truncate on os.memory_reads
  for each statement execute function os.fn_keep();
alter table os.memory_reads enable always trigger memory_reads_kept;

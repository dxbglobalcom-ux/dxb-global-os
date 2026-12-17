-- An earlier wait has no question to answer. Hold the writers out until
-- both the old waits and the rules of unfinished jobs have been checked.
set local role os_owner;

lock table os.jobs in access exclusive mode;
lock table os.runs in access exclusive mode;
lock table os.tool_calls in access exclusive mode;
lock table os.desk_entries in access exclusive mode;
lock table os.desk_inputs in access exclusive mode;
do $upgrade$
begin
  if exists (select 1 from os.jobs j where j.status = 'waiting' and j.waits_on in ('choice', 'approval')) then
    raise exception '0022: a job waits without a recorded question' using errcode = 'object_not_in_prerequisite_state';
  end if;
  if exists (
    select 1 from os.jobs j join os.parts p on p.job_id = j.id
     where j.status in ('received', 'routed', 'working', 'waiting') and p.rule in ('ceo.choice', 'client.approval')
  ) then
    raise exception '0022: an open job already uses a gate rule' using errcode = 'object_not_in_prerequisite_state';
  end if;
end
$upgrade$;

-- A number names a version on this job. The base can skip abandoned
-- attempts, but it must name the same thing on the same job.
create table os.artifacts (
  job_id  pg_catalog.uuid not null,
  number  pg_catalog.int4 not null,
  name    pg_catalog.text not null,
  base    pg_catalog.int4 not null,
  version pg_catalog.int4 not null,
  before  pg_catalog.int4 generated always as (nullif(base, 0)) stored,
  about   pg_catalog.text not null,
  files   pg_catalog.text not null,
  hash    pg_catalog.text not null,
  part_id pg_catalog.uuid not null,
  run_id  pg_catalog.uuid not null,
  made_by pg_catalog.uuid not null references os.principals (id) on delete restrict,
  made_at pg_catalog.timestamptz not null,
  primary key (job_id, number),
  constraint artifacts_version_key unique (job_id, name, version),
  constraint artifacts_run_key unique (run_id, name),
  constraint artifacts_exact_key unique (job_id, number, hash),
  constraint artifacts_before_fkey foreign key (job_id, name, before)
    references os.artifacts (job_id, name, version) on delete restrict,
  constraint artifacts_run_fkey foreign key (job_id, part_id, run_id)
    references os.runs (job_id, part_id, id) on delete restrict,
  constraint artifacts_number_check check (number > 0),
  constraint artifacts_name_check check (
    pg_catalog.char_length(name) between 1 and 64 and name collate pg_catalog."C" ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  constraint artifacts_version_check check (base >= 0 and version > base),
  constraint artifacts_about_check check (
    pg_catalog.char_length(about) between 1 and 200 and
    about collate pg_catalog."C" !~ E'[\\u0001-\\u001f\\u007f-\\u009f\\u2028\\u2029\\U000e0000-\\U000e007f]' and
    (pg_catalog.left(about, 1) || pg_catalog.right(about, 1)) collate pg_catalog."C" !~ E'[\\u0020\\u00a0\\u00ad\\u061c\\u1680\\u180e\\u2000-\\u200f\\u202a-\\u202f\\u205f-\\u206f\\u3000\\ufeff]'),
  -- Hold the form of every line here. The door compares paths and sums sizes.
  constraint artifacts_files_check check (case when pg_catalog.octet_length(files) > 600000 then false else
    files collate pg_catalog."C" ~ E'^artifact 1(\n[0-9a-f]{64} (0|[1-9][0-9]{0,9}) [A-Za-z0-9_][A-Za-z0-9_./-]{0,199})+\n$'
    and files collate pg_catalog."C" !~ E'/[./\n-]'
    and pg_catalog.octet_length(files) - pg_catalog.octet_length(pg_catalog.replace(files, E'\n', '')) <= 2001 end),
  constraint artifacts_hash_check check (
    hash = pg_catalog.encode(pg_catalog.sha256(pg_catalog.convert_to(files, 'UTF8')), 'hex')),
  constraint artifacts_time_check check (pg_catalog.isfinite(made_at))
);
comment on table os.artifacts is 'one immutable list of files per version, with the run that made it and the hash of the list';

create trigger artifacts_kept before update or delete or truncate on os.artifacts
  for each statement execute function os.fn_keep();
alter table os.artifacts enable always trigger artifacts_kept;

create table os.artifact_checks (
  job_id     pg_catalog.uuid not null,
  artifact   pg_catalog.int4 not null,
  number     pg_catalog.int8 generated always as identity primary key,
  part_id    pg_catalog.uuid not null,
  run_id     pg_catalog.uuid not null,
  passed     pg_catalog.bool not null,
  words      pg_catalog.text,
  checked_by pg_catalog.uuid not null references os.principals (id) on delete restrict,
  checked_at pg_catalog.timestamptz not null,
  constraint artifact_checks_run_key unique (run_id, artifact),
  constraint artifact_checks_version_fkey foreign key (job_id, artifact)
    references os.artifacts (job_id, number) on delete restrict,
  constraint artifact_checks_run_fkey foreign key (job_id, part_id, run_id)
    references os.runs (job_id, part_id, id) on delete restrict,
  constraint artifact_checks_words_check check (
    (passed or words is not null) and
    (words is null or (pg_catalog.char_length(words) between 1 and 1000 and
      words collate pg_catalog."C" !~ E'[\\U000e0000-\\U000e007f]' and
      words collate pg_catalog."C" ~ E'[^\\u0001-\\u001f\\u007f-\\u009f\\u2028\\u2029\\u0020\\u00a0\\u00ad\\u061c\\u1680\\u180e\\u2000-\\u200f\\u202a-\\u202f\\u205f-\\u206f\\u3000\\ufeff]'))),
  constraint artifact_checks_time_check check (pg_catalog.isfinite(checked_at))
);
comment on table os.artifact_checks is 'what a checker found on one version during one run';
create index artifact_checks_job_idx on os.artifact_checks (job_id, artifact);

create trigger artifact_checks_kept before update or delete or truncate on os.artifact_checks
  for each statement execute function os.fn_keep();
alter table os.artifact_checks enable always trigger artifact_checks_kept;

create table os.asks (
  id       pg_catalog.uuid primary key,
  kind     pg_catalog.text not null,
  number   pg_catalog.int8 generated always as identity unique,
  job_id   pg_catalog.uuid not null,
  part_id  pg_catalog.uuid not null,
  run_id   pg_catalog.uuid not null,
  about    pg_catalog.text not null,
  asked_by pg_catalog.uuid not null references os.principals (id) on delete restrict,
  asked_at pg_catalog.timestamptz not null,
  constraint asks_run_key unique (run_id),
  constraint asks_kind_key unique (id, kind),
  constraint asks_job_key unique (id, job_id),
  constraint asks_run_fkey foreign key (job_id, part_id, run_id)
    references os.runs (job_id, part_id, id) on delete restrict,
  constraint asks_kind_check check (kind in ('choice', 'approval')),
  constraint asks_about_check check (
    pg_catalog.char_length(about) between 1 and 200 and
    about collate pg_catalog."C" !~ E'[\\u0001-\\u001f\\u007f-\\u009f\\u2028\\u2029\\U000e0000-\\U000e007f]' and
    (pg_catalog.left(about, 1) || pg_catalog.right(about, 1)) collate pg_catalog."C" !~ E'[\\u0020\\u00a0\\u00ad\\u061c\\u1680\\u180e\\u2000-\\u200f\\u202a-\\u202f\\u205f-\\u206f\\u3000\\ufeff]'),
  constraint asks_time_check check (pg_catalog.isfinite(asked_at))
);
comment on table os.asks is 'one question per run, ordered even when two questions have the same timestamp';
-- A gate asks for its own last question. The sweep asks across gates of one kind.
create index asks_part_idx on os.asks (part_id, number);
create index asks_job_idx on os.asks (job_id, kind, number);

create trigger asks_kept before update or delete or truncate on os.asks
  for each statement execute function os.fn_keep();
alter table os.asks enable always trigger asks_kept;

create table os.ask_versions (
  ask_id   pg_catalog.uuid not null,
  artifact pg_catalog.int4 not null,
  job_id   pg_catalog.uuid not null,
  place    pg_catalog.int4 not null,
  primary key (ask_id, artifact),
  constraint ask_versions_place_key unique (ask_id, place),
  constraint ask_versions_ask_fkey foreign key (ask_id, job_id)
    references os.asks (id, job_id) on delete restrict,
  constraint ask_versions_version_fkey foreign key (job_id, artifact)
    references os.artifacts (job_id, number) on delete restrict,
  constraint ask_versions_place_check check (place between 1 and 10)
);
comment on table os.ask_versions is 'the versions offered with a question, in the order shown';

create trigger ask_versions_kept before update or delete or truncate on os.ask_versions
  for each statement execute function os.fn_keep();
alter table os.ask_versions enable always trigger ask_versions_kept;

create table os.choices (
  ask_id     pg_catalog.uuid primary key,
  kind       pg_catalog.text not null,
  picked     pg_catalog.int4,
  words      pg_catalog.text,
  decided_by pg_catalog.uuid not null references os.principals (id) on delete restrict,
  decided_at pg_catalog.timestamptz not null,
  constraint choices_ask_fkey foreign key (ask_id, kind) references os.asks (id, kind) on delete restrict,
  constraint choices_picked_fkey foreign key (ask_id, picked)
    references os.ask_versions (ask_id, artifact) on delete restrict,
  constraint choices_kind_check check (kind = 'choice'),
  constraint choices_words_check check (
    (picked is not null or words is not null) and
    (words is null or (pg_catalog.char_length(words) between 1 and 1000 and
      words collate pg_catalog."C" !~ E'[\\U000e0000-\\U000e007f]' and
      words collate pg_catalog."C" ~ E'[^\\u0001-\\u001f\\u007f-\\u009f\\u2028\\u2029\\u0020\\u00a0\\u00ad\\u061c\\u1680\\u180e\\u2000-\\u200f\\u202a-\\u202f\\u205f-\\u206f\\u3000\\ufeff]'))),
  constraint choices_time_check check (pg_catalog.isfinite(decided_at))
);
comment on table os.choices is 'the version the CEO picked or his reason for choosing none';

create trigger choices_kept before update or delete or truncate on os.choices
  for each statement execute function os.fn_keep();
alter table os.choices enable always trigger choices_kept;

-- No member of a client key may be absent. The authority binds the
-- contact to this client and the principal to that same contact.
alter table os.job_births add constraint job_births_job_deal_key unique (job_id, deal_id);

create table os.approvals (
  ask_id       pg_catalog.uuid primary key,
  kind         pg_catalog.text not null,
  job_id       pg_catalog.uuid not null,
  artifact     pg_catalog.int4 not null,
  company_id   pg_catalog.uuid not null,
  client_id    pg_catalog.uuid not null,
  deal_id      pg_catalog.uuid not null,
  source_id    pg_catalog.uuid not null,
  use_id       pg_catalog.uuid not null,
  channel_id   pg_catalog.uuid not null,
  authority_id pg_catalog.uuid not null,
  contact_id   pg_catalog.uuid not null,
  party_id     pg_catalog.uuid not null,
  given_by     pg_catalog.uuid not null,
  approved     pg_catalog.bool not null,
  words        pg_catalog.text,
  source_key   pg_catalog.text not null,
  digest       pg_catalog.text not null,
  said_at      pg_catalog.timestamptz not null,
  given_at     pg_catalog.timestamptz not null,
  constraint approvals_kind_fkey foreign key (ask_id, kind) references os.asks (id, kind) on delete restrict,
  constraint approvals_ask_fkey foreign key (ask_id, job_id) references os.asks (id, job_id) on delete restrict,
  constraint approvals_version_fkey foreign key (ask_id, artifact)
    references os.ask_versions (ask_id, artifact) on delete restrict,
  constraint approvals_job_fkey foreign key (company_id, job_id) references os.jobs (company_id, id) on delete restrict,
  constraint approvals_client_fkey foreign key (job_id, client_id) references os.jobs (id, client_id) on delete restrict,
  constraint approvals_deal_fkey foreign key (job_id, deal_id)
    references os.job_births (job_id, deal_id) on delete restrict,
  constraint approvals_message_source_fkey foreign key (source_id, channel_id)
    references os.message_sources (id, channel_id) on delete restrict,
  constraint approvals_use_fkey foreign key (company_id, use_id)
    references os.channel_uses (company_id, id) on delete restrict,
  constraint approvals_channel_fkey foreign key (use_id, channel_id)
    references os.channel_uses (id, channel_id) on delete restrict,
  constraint approvals_authority_fkey foreign key (authority_id, client_id)
    references os.contact_authorities (id, relationship_id) on delete restrict,
  constraint approvals_contact_fkey foreign key (authority_id, contact_id, party_id)
    references os.contact_authorities (id, contact_id, party_id) on delete restrict,
  constraint approvals_giver_fkey foreign key (given_by, contact_id)
    references os.principals (id, contact_id) on delete restrict,
  constraint approvals_source_key unique (source_id, source_key),
  constraint approvals_kind_check check (kind = 'approval'),
  constraint approvals_words_check check (
    (approved or words is not null) and
    (words is null or (pg_catalog.char_length(words) between 1 and 4000 and
      words collate pg_catalog."C" !~ E'[\\U000e0000-\\U000e007f]' and
      words collate pg_catalog."C" ~ E'[^\\u0001-\\u001f\\u007f-\\u009f\\u2028\\u2029\\u0020\\u00a0\\u00ad\\u061c\\u1680\\u180e\\u2000-\\u200f\\u202a-\\u202f\\u205f-\\u206f\\u3000\\ufeff]'))),
  constraint approvals_source_check check (pg_catalog.octet_length(source_key) between 1 and 1000 and
    source_key collate pg_catalog."C" !~ E'[\\u0001-\\u001f\\u007f-\\u009f\\u2028\\u2029]'),
  constraint approvals_digest_check check (digest collate pg_catalog."C" ~ '^[0-9a-f]{64}$'),
  constraint approvals_times_check check (
    pg_catalog.isfinite(said_at) and pg_catalog.isfinite(given_at) and said_at <= given_at)
);
comment on table os.approvals is 'the answer of an authorised contact about one version of a commissioned job';
create index approvals_job_idx on os.approvals (job_id, artifact);

create trigger approvals_kept before update or delete or truncate on os.approvals
  for each statement execute function os.fn_keep();
alter table os.approvals enable always trigger approvals_kept;

create table os.verdicts (
  number     pg_catalog.int8 generated always as identity primary key,
  request_id pg_catalog.uuid not null unique,
  job_id     pg_catalog.uuid not null,
  artifact   pg_catalog.int4 not null,
  level      pg_catalog.text,
  words      pg_catalog.text not null,
  given_by   pg_catalog.uuid not null references os.principals (id) on delete restrict,
  given_at   pg_catalog.timestamptz not null,
  constraint verdicts_version_fkey foreign key (job_id, artifact)
    references os.artifacts (job_id, number) on delete restrict,
  constraint verdicts_level_check check (level is null or level in ('praised', 'accepted', 'refused')),
  constraint verdicts_words_check check (
    pg_catalog.char_length(words) between 1 and 4000 and
      words collate pg_catalog."C" !~ E'[\\U000e0000-\\U000e007f]' and
      words collate pg_catalog."C" ~ E'[^\\u0001-\\u001f\\u007f-\\u009f\\u2028\\u2029\\u0020\\u00a0\\u00ad\\u061c\\u1680\\u180e\\u2000-\\u200f\\u202a-\\u202f\\u205f-\\u206f\\u3000\\ufeff]'),
  constraint verdicts_time_check check (pg_catalog.isfinite(given_at))
);
comment on table os.verdicts is 'the words and optional level the CEO gave a particular version, one row per request';

create trigger verdicts_kept before update or delete or truncate on os.verdicts
  for each statement execute function os.fn_keep();
alter table os.verdicts enable always trigger verdicts_kept;

alter table os.runs add constraint runs_id_job_key unique (id, job_id);
alter table os.tool_calls
  add column job_id pg_catalog.uuid,
  add column artifact pg_catalog.int4,
  add constraint tool_calls_pair_check check ((job_id is null) = (artifact is null)),
  add constraint tool_calls_job_fkey foreign key (run_id, job_id) references os.runs (id, job_id) on delete restrict,
  add constraint tool_calls_artifact_fkey foreign key (job_id, artifact)
    references os.artifacts (job_id, number) on delete restrict;

create or replace trigger tool_calls_fixed after insert or update on os.tool_calls
  for each row execute function os.fn_fixed('id', 'run_id', 'tool_id', 'started_at', 'job_id', 'artifact', 'end=ended_at');
alter table os.tool_calls enable always trigger tool_calls_fixed;

alter table os.desk_inputs
  alter column entry drop not null,
  add column artifact pg_catalog.int4,
  add constraint desk_inputs_artifact_fkey foreign key (job_id, artifact)
    references os.artifacts (job_id, number) on delete restrict,
  add constraint desk_inputs_artifact_key unique (job_id, spec, artifact),
  add constraint desk_inputs_one_check check ((entry is null) <> (artifact is null)),
  drop constraint desk_inputs_older_check,
  add constraint desk_inputs_older_check check (entry is null or entry < spec);
comment on table os.desk_inputs is 'the entries and versions a spec names in order, with the reason for each';

create index events_job_idx on os.events (job_id, id) where job_id is not null;

-- The functions pass installs the wider signatures on both a clean build and an upgrade.
drop function if exists os.desk_write(pg_catalog.uuid, pg_catalog.uuid, pg_catalog.text, pg_catalog.uuid, pg_catalog.text, pg_catalog.text, pg_catalog.int4, pg_catalog.bool, pg_catalog.int4[], pg_catalog.text[], pg_catalog.text[]);
drop function if exists os.fn_desk_write(pg_catalog.uuid, pg_catalog.uuid, pg_catalog.uuid, pg_catalog.uuid, pg_catalog.uuid, pg_catalog.text, pg_catalog.uuid, pg_catalog.text, pg_catalog.text, pg_catalog.int4, pg_catalog.bool, pg_catalog.int4[], pg_catalog.text[], pg_catalog.text[]);
drop function if exists os.desk_read(pg_catalog.uuid, pg_catalog.int4);
drop function if exists os.desk_headlines(pg_catalog.uuid, pg_catalog.text, pg_catalog.int4);
drop function if exists os.desk_open(pg_catalog.uuid, pg_catalog.int4);
drop function if exists os.call_start(pg_catalog.uuid, pg_catalog.uuid);

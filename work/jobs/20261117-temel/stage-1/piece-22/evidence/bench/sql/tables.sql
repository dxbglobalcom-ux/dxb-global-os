-- Rough bench build of decisions 1-5 of piece 22's SPEC §2 (not the repository's file).
begin;
set local role os_owner;
alter table os.runs add constraint runs_job_part_id_key unique (job_id, part_id, id);

create table os.desk_entries (
  job_id uuid not null,
  number integer not null,
  request_id uuid not null,
  kind text not null,
  part_id uuid,
  run_id uuid,
  from_part_id uuid,
  actor_id uuid not null,
  replaces integer,
  closes boolean not null,
  headline text not null,
  body text,
  written_at timestamptz not null,
  stands_open boolean generated always as (not closes) stored,
  replaces_open boolean generated always as (case when replaces is not null then true end) stored,
  constraint desk_entries_pkey primary key (job_id, number),
  constraint desk_entries_number_check check (number > 0),
  constraint desk_entries_request_key unique (job_id, request_id),
  constraint desk_entries_kind_check check (kind in ('brief','plan','decision','spec','result','handover','note','open_item')),
  constraint desk_entries_part_check check ((part_id is not null) = (kind in ('spec','result','handover','note'))),
  constraint desk_entries_run_check check (
    (run_id is null) = (from_part_id is null)
    and (run_id is not null or kind in ('brief','spec'))
    and (kind not in ('result','handover') or from_part_id is not distinct from part_id)
    and (kind <> 'note' or from_part_id is distinct from part_id)),
  constraint desk_entries_closes_check check (not closes or (kind in ('decision','note','open_item') and replaces is not null)),
  constraint desk_entries_older_check check (replaces is null or replaces < number),
  constraint desk_entries_headline_check check (char_length(headline) between 1 and 200 and headline !~ '[[:cntrl:]]' and headline !~ '^[[:space:]]|[[:space:]]$'),
  constraint desk_entries_body_check check ((body is null or body ~ '[^[:space:]]') and (body is not null or kind not in ('brief','plan','spec'))),
  constraint desk_entries_time_check check (isfinite(written_at)),
  constraint desk_entries_job_fkey foreign key (job_id) references os.jobs (id) on delete restrict,
  constraint desk_entries_part_fkey foreign key (job_id, part_id) references os.parts (job_id, id) on delete restrict,
  constraint desk_entries_run_fkey foreign key (job_id, from_part_id, run_id) references os.runs (job_id, part_id, id) on delete restrict,
  constraint desk_entries_actor_fkey foreign key (actor_id) references os.principals (id) on delete restrict,
  constraint desk_entries_replaces_key unique (job_id, replaces),
  constraint desk_entries_line_key unique (job_id, kind, number, stands_open),
  constraint desk_entries_part_line_key unique (job_id, part_id, number),
  constraint desk_entries_replaces_fkey foreign key (job_id, kind, replaces, replaces_open) references os.desk_entries (job_id, kind, number, stands_open) on delete restrict,
  constraint desk_entries_replaces_part_fkey foreign key (job_id, part_id, replaces) references os.desk_entries (job_id, part_id, number) on delete restrict
);
create unique index desk_entries_one_brief_idx on os.desk_entries (job_id) where kind = 'brief' and replaces is null;
create unique index desk_entries_one_plan_idx on os.desk_entries (job_id) where kind = 'plan' and replaces is null;
create unique index desk_entries_one_of_a_part_idx on os.desk_entries (part_id, kind) where kind in ('spec','result','handover') and replaces is null;

create table os.desk_inputs (
  job_id uuid not null,
  spec integer not null,
  number integer not null,
  entry integer not null,
  place text,
  why text not null,
  constraint desk_inputs_pkey primary key (job_id, spec, number),
  constraint desk_inputs_number_check check (number between 1 and 20),
  constraint desk_inputs_words_check check (
    (place is null or (char_length(place) between 1 and 200 and place !~ '[[:cntrl:]]' and place !~ '^[[:space:]]|[[:space:]]$'))
    and char_length(why) between 1 and 300 and why !~ '[[:cntrl:]]' and why !~ '^[[:space:]]|[[:space:]]$'),
  constraint desk_inputs_older_check check (entry < spec),
  constraint desk_inputs_once_key unique (job_id, spec, entry),
  constraint desk_inputs_spec_fkey foreign key (job_id, spec) references os.desk_entries (job_id, number) on delete restrict,
  constraint desk_inputs_entry_fkey foreign key (job_id, entry) references os.desk_entries (job_id, number) on delete restrict
);

create table os.desk_reads (
  id bigint generated always as identity,
  job_id uuid not null,
  part_id uuid not null,
  run_id uuid not null,
  what text not null,
  desk_at integer not null,
  entries integer not null,
  characters integer not null,
  entry integer,
  section text,
  budget integer,
  left_out integer,
  read_at timestamptz not null,
  constraint desk_reads_pkey primary key (id),
  constraint desk_reads_what_check check (what in ('slice','headlines','entry')),
  constraint desk_reads_shape_check check (
    (entry is not null) = (what = 'entry') and (section is not null) = (what = 'headlines')
    and (budget is not null) = (what = 'slice') and (left_out is not null) = (what = 'slice')
    and desk_at >= 0 and entries >= 0 and characters >= 0
    and coalesce(budget, 0) >= 0 and coalesce(left_out, 0) >= 0 and coalesce(entry, 1) >= 1),
  constraint desk_reads_time_check check (isfinite(read_at)),
  constraint desk_reads_run_fkey foreign key (job_id, part_id, run_id) references os.runs (job_id, part_id, id) on delete restrict,
  constraint desk_reads_entry_fkey foreign key (job_id, entry) references os.desk_entries (job_id, number) on delete restrict
);

create trigger desk_entries_kept before update or delete or truncate on os.desk_entries for each statement execute function os.fn_keep();
create trigger desk_inputs_kept before update or delete or truncate on os.desk_inputs for each statement execute function os.fn_keep();
create trigger desk_reads_kept before update or delete or truncate on os.desk_reads for each statement execute function os.fn_keep();
alter table os.desk_entries enable always trigger desk_entries_kept;
alter table os.desk_inputs enable always trigger desk_inputs_kept;
alter table os.desk_reads enable always trigger desk_reads_kept;
commit;

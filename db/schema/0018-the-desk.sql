-- A number belongs to one job. Each key that follows a number carries the job with it.
-- The run names both the job and the part that wrote, even on a note addressed elsewhere.
-- Nothing on the desk changes. A correction is another entry, and the reading of an old
-- version is still a fact about the worker that saw it.
set local role os_owner;

alter table os.runs add constraint runs_job_part_id_key unique (job_id, part_id, id);

create table os.desk_entries (
  job_id        pg_catalog.uuid not null,
  number        pg_catalog.int4 not null,
  request_id    pg_catalog.uuid not null,
  kind          pg_catalog.text not null,
  part_id       pg_catalog.uuid,
  run_id        pg_catalog.uuid,
  from_part_id  pg_catalog.uuid,
  actor_id      pg_catalog.uuid not null,
  replaces      pg_catalog.int4,
  closes        pg_catalog.bool not null,
  headline      pg_catalog.text not null,
  body          pg_catalog.text,
  written_at    pg_catalog.timestamptz not null,
  stands_open   pg_catalog.bool generated always as (not closes) stored,
  replaces_open pg_catalog.bool generated always as (case when replaces is not null then true end) stored,
  primary key (job_id, number),
  constraint desk_entries_request_key unique (job_id, request_id),
  constraint desk_entries_job_fkey foreign key (job_id) references os.jobs (id) on delete restrict,
  constraint desk_entries_part_fkey foreign key (job_id, part_id) references os.parts (job_id, id) on delete restrict,
  constraint desk_entries_run_fkey foreign key (job_id, from_part_id, run_id)
    references os.runs (job_id, part_id, id) on delete restrict,
  constraint desk_entries_actor_fkey foreign key (actor_id) references os.principals (id) on delete restrict,
  constraint desk_entries_number_check check (number > 0),
  constraint desk_entries_kind_check check (
    kind in ('brief', 'plan', 'decision', 'spec', 'result', 'handover', 'note', 'open_item')),
  constraint desk_entries_part_check check (
    (part_id is not null) = (kind in ('spec', 'result', 'handover', 'note'))),
  constraint desk_entries_run_check check (
    ((run_id is null and from_part_id is null and kind in ('brief', 'spec')) or
     (run_id is not null and from_part_id is not null and kind <> 'brief')) and
    (kind not in ('result', 'handover') or from_part_id is not distinct from part_id) and
    (kind <> 'note' or closes or from_part_id is distinct from part_id)),
  -- A line moves only forward. The first key on a predecessor requires it to be open.
  -- The second also holds its part for the kinds that have one.
  constraint desk_entries_replaces_key unique (job_id, replaces),
  constraint desk_entries_line_key unique (job_id, kind, number, stands_open),
  constraint desk_entries_part_line_key unique (job_id, part_id, number),
  constraint desk_entries_replaces_fkey foreign key (job_id, kind, replaces, replaces_open)
    references os.desk_entries (job_id, kind, number, stands_open) on delete restrict,
  constraint desk_entries_replaces_part_fkey foreign key (job_id, part_id, replaces)
    references os.desk_entries (job_id, part_id, number) on delete restrict,
  constraint desk_entries_older_check check (replaces is null or replaces < number),
  constraint desk_entries_closes_check check (
    not closes or (replaces is not null and kind in ('decision', 'note', 'open_item'))),
  -- Control characters break a line. Spaces and invisible marks can join letters inside it.
  -- Name the characters here and at both writers so the database locale decides none of them.
  constraint desk_entries_headline_check check (
    pg_catalog.char_length(headline) between 1 and 200 and
    headline collate pg_catalog."C" !~ E'[\\u0001-\\u001f\\u007f-\\u009f\\u2028\\u2029]' and
    (pg_catalog.left(headline, 1) || pg_catalog.right(headline, 1)) collate pg_catalog."C" !~ E'[\\u0020\\u00a0\\u00ad\\u061c\\u1680\\u180e\\u2000-\\u200f\\u202a-\\u202f\\u205f-\\u206f\\u3000\\ufeff]'),
  constraint desk_entries_body_check check (
    (body is not null or kind not in ('brief', 'plan', 'spec')) and
    (body is null or body collate pg_catalog."C" ~ E'[^\\u0001-\\u001f\\u007f-\\u009f\\u2028\\u2029\\u0020\\u00a0\\u00ad\\u061c\\u1680\\u180e\\u2000-\\u200f\\u202a-\\u202f\\u205f-\\u206f\\u3000\\ufeff]')),
  constraint desk_entries_time_check check (pg_catalog.isfinite(written_at))
);
comment on table os.desk_entries is 'the record of one job, numbered from one on its own desk and kept through every correction';

create unique index desk_entries_one_brief_idx on os.desk_entries (job_id) where kind = 'brief' and replaces is null;
create unique index desk_entries_one_plan_idx on os.desk_entries (job_id) where kind = 'plan' and replaces is null;
create unique index desk_entries_one_of_a_part_idx on os.desk_entries (part_id, kind)
  where kind in ('spec', 'result', 'handover') and replaces is null;

create trigger desk_entries_kept before update or delete or truncate on os.desk_entries
  for each statement execute function os.fn_keep();
alter table os.desk_entries enable always trigger desk_entries_kept;

create table os.desk_inputs (
  job_id pg_catalog.uuid not null,
  spec   pg_catalog.int4 not null,
  number pg_catalog.int4 not null,
  entry  pg_catalog.int4 not null,
  place  pg_catalog.text,
  why    pg_catalog.text not null,
  primary key (job_id, spec, number),
  constraint desk_inputs_spec_fkey foreign key (job_id, spec)
    references os.desk_entries (job_id, number) on delete restrict,
  constraint desk_inputs_entry_fkey foreign key (job_id, entry)
    references os.desk_entries (job_id, number) on delete restrict,
  constraint desk_inputs_once_key unique (job_id, spec, entry),
  constraint desk_inputs_number_check check (number between 1 and 20),
  constraint desk_inputs_older_check check (entry < spec),
  constraint desk_inputs_words_check check (
    (place is null or (pg_catalog.char_length(place) between 1 and 200 and
      place collate pg_catalog."C" !~ E'[\\u0001-\\u001f\\u007f-\\u009f\\u2028\\u2029]' and
      (pg_catalog.left(place, 1) || pg_catalog.right(place, 1)) collate pg_catalog."C" !~ E'[\\u0020\\u00a0\\u00ad\\u061c\\u1680\\u180e\\u2000-\\u200f\\u202a-\\u202f\\u205f-\\u206f\\u3000\\ufeff]')) and
    pg_catalog.char_length(why) between 1 and 300 and
    why collate pg_catalog."C" !~ E'[\\u0001-\\u001f\\u007f-\\u009f\\u2028\\u2029]' and
    (pg_catalog.left(why, 1) || pg_catalog.right(why, 1)) collate pg_catalog."C" !~ E'[\\u0020\\u00a0\\u00ad\\u061c\\u1680\\u180e\\u2000-\\u200f\\u202a-\\u202f\\u205f-\\u206f\\u3000\\ufeff]')
);
comment on table os.desk_inputs is 'the exact earlier entries a spec names, in the order it gives, with the reason for each';

create trigger desk_inputs_kept before update or delete or truncate on os.desk_inputs
  for each statement execute function os.fn_keep();
alter table os.desk_inputs enable always trigger desk_inputs_kept;

create table os.desk_reads (
  id         pg_catalog.int8 generated always as identity primary key,
  job_id     pg_catalog.uuid not null,
  part_id    pg_catalog.uuid not null,
  run_id     pg_catalog.uuid not null,
  what       pg_catalog.text not null,
  desk_at    pg_catalog.int4 not null,
  entries    pg_catalog.int4 not null,
  characters pg_catalog.int4 not null,
  entry      pg_catalog.int4,
  section    pg_catalog.text,
  budget     pg_catalog.int4,
  left_out   pg_catalog.int4,
  read_at    pg_catalog.timestamptz not null,
  constraint desk_reads_run_fkey foreign key (job_id, part_id, run_id)
    references os.runs (job_id, part_id, id) on delete restrict,
  constraint desk_reads_entry_fkey foreign key (job_id, entry)
    references os.desk_entries (job_id, number) on delete restrict,
  constraint desk_reads_what_check check (what in ('slice', 'headlines', 'entry')),
  constraint desk_reads_shape_check check (
    (entry is not null) = (what = 'entry') and (section is not null) = (what = 'headlines') and
    (budget is not null) = (what = 'slice') and (left_out is not null) = (what = 'slice') and
    id >= 0 and desk_at >= 0 and entries >= 0 and characters >= 0 and
    (entry is null or entry between 0 and desk_at) and
    (section is null or section in ('spec', 'brief', 'decision', 'plan', 'handover', 'check_note',
                                   'input', 'own_result', 'own_note', 'note', 'open_item', 'result', 'all')) and
    (budget is null or budget >= 0) and (left_out is null or left_out >= 0)),
  constraint desk_reads_time_check check (pg_catalog.isfinite(read_at))
);
comment on table os.desk_reads is 'what a run was handed, including an empty page, and the cost of the answer in characters';

create trigger desk_reads_kept before update or delete or truncate on os.desk_reads
  for each statement execute function os.fn_keep();
alter table os.desk_reads enable always trigger desk_reads_kept;

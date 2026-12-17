-- No existing job may continue past this change without its screening part.
-- Hold off new births and moves until the whole file stands.
set local role os_owner;
lock table os.jobs in access exclusive mode;
do $upgrade$
begin
  if exists (
    select 1 from os.jobs j where j.status in ('received', 'routed', 'working', 'waiting')
       and not exists (select 1 from os.parts p where p.job_id = j.id and p.rule = 'halal.screen')
  ) then
    raise exception '0021: an open job has no screening part' using errcode = 'object_not_in_prerequisite_state';
  end if;
end
$upgrade$;

create table os.rulings (
  id         pg_catalog.uuid primary key,
  number     pg_catalog.int8 generated always as identity,
  key        pg_catalog.text not null,
  base       pg_catalog.int4 not null,
  version    pg_catalog.int4 not null,
  before     pg_catalog.int4 generated always as (nullif(base, 0)) stored,
  withdraws  pg_catalog.bool not null,
  covers     pg_catalog.text,
  reach      pg_catalog.text,
  written_by pg_catalog.uuid not null,
  written_at pg_catalog.timestamptz not null,
  signed_in  pg_catalog.xid8 not null default pg_catalog.pg_current_xact_id(),
  constraint rulings_number_key unique (number),
  constraint rulings_version_key unique (key, version),
  constraint rulings_before_fkey foreign key (key, before) references os.rulings (key, version) on delete restrict,
  constraint rulings_actor_fkey foreign key (written_by) references os.principals (id) on delete restrict,
  constraint rulings_key_check check (
    pg_catalog.char_length(key) between 1 and 64 and key collate pg_catalog."C" ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  constraint rulings_version_check check (base >= 0 and version = base::pg_catalog.int8 + 1),
  constraint rulings_withdraws_check check (not withdraws or base > 0),
  constraint rulings_covers_check check (
    (covers is null) = withdraws and (covers is null or (pg_catalog.char_length(covers) between 1 and 2000 and
      covers collate pg_catalog."C" !~ E'[\\U000e0000-\\U000e007f]' and
      covers collate pg_catalog."C" ~ E'[^\\u0001-\\u001f\\u007f-\\u009f\\u2028\\u2029\\u0020\\u00a0\\u00ad\\u061c\\u1680\\u180e\\u2000-\\u200f\\u202a-\\u202f\\u205f-\\u206f\\u3000\\ufeff]'))),
  constraint rulings_reach_check check (
    (reach is null) = withdraws and (reach is null or reach in ('all', 'own', 'client'))),
  constraint rulings_time_check check (pg_catalog.isfinite(written_at))
);
comment on table os.rulings is 'each version of a ruling in the CEO''s words, numbered across all rulings';

create table os.ruling_terms (
  ruling_id pg_catalog.uuid not null,
  number    pg_catalog.int4 not null,
  phrase    pg_catalog.text not null,
  match     pg_catalog.text not null,
  effect    pg_catalog.text not null,
  primary key (ruling_id, number),
  constraint ruling_terms_phrase_key unique (ruling_id, phrase, match),
  constraint ruling_terms_ruling_fkey foreign key (ruling_id) references os.rulings (id) on delete restrict,
  constraint ruling_terms_number_check check (number between 1 and 1000),
  constraint ruling_terms_phrase_check check (
    pg_catalog.char_length(phrase) between 1 and 100 and
    phrase collate pg_catalog."C" !~ E'[\\u0001-\\u001f\\u007f-\\u009f\\u2028\\u2029\\U000e0000-\\U000e007f]' and
    (pg_catalog.left(phrase, 1) || pg_catalog.right(phrase, 1)) collate pg_catalog."C" !~ E'[\\u0020\\u00a0\\u00ad\\u061c\\u1680\\u180e\\u2000-\\u200f\\u202a-\\u202f\\u205f-\\u206f\\u3000\\ufeff]'),
  constraint ruling_terms_match_check check (match in ('word', 'start', 'anywhere')),
  constraint ruling_terms_effect_check check (effect in ('refuse', 'ask', 'clear'))
);
comment on table os.ruling_terms is 'the terms signed with one version, in the order given';

-- A savepoint belongs to the same signing. Once the transaction ends,
-- even a ruling with no terms has a closed list.
create or replace function os.fn_ruling_signed() returns pg_catalog.trigger
  language plpgsql security definer set search_path = pg_catalog, pg_temp
as $guard$
begin
  if TG_WHEN <> 'AFTER' or TG_LEVEL <> 'ROW' or TG_OP <> 'INSERT' or TG_NARGS <> 0 or
     TG_RELID not in ('os.rulings'::pg_catalog.regclass, 'os.ruling_terms'::pg_catalog.regclass) then
    raise exception 'os.fn_ruling_signed: use an after insert trigger on each ruling or term'
      using errcode = 'trigger_protocol_violated';
  end if;
  if TG_RELID = 'os.rulings'::pg_catalog.regclass then
    if new.signed_in is distinct from pg_catalog.pg_current_xact_id() then
      raise exception 'os.fn_ruling_signed: sign the version in this transaction' using errcode = 'restrict_violation';
    end if;
  elsif not exists (
    select 1 from os.rulings r where r.id = new.ruling_id and not r.withdraws
       and r.signed_in = pg_catalog.pg_current_xact_id()
  ) then
    raise exception 'os.fn_ruling_signed: give terms only when signing a ruling that stands'
      using errcode = 'restrict_violation';
  end if;
  return null;
end
$guard$;
revoke all on function os.fn_ruling_signed() from public;
comment on function os.fn_ruling_signed() is 'guard: a ruling takes terms only at signing and a withdrawal takes none';

-- A brief may stop before there is a job. A worker always speaks for
-- a particular run. A later birth by permission names the original question.
create table os.screenings (
  id           pg_catalog.uuid primary key,
  number       pg_catalog.int8 generated always as identity,
  what         pg_catalog.text not null,
  answer       pg_catalog.text not null,
  ruling_at    pg_catalog.int8 not null,
  company_id   pg_catalog.uuid not null,
  client_id    pg_catalog.uuid,
  own          pg_catalog.bool generated always as (client_id is null) stored,
  job_id       pg_catalog.uuid,
  part_id      pg_catalog.uuid,
  run_id       pg_catalog.uuid,
  came_through pg_catalog.text,
  source_id    pg_catalog.uuid,
  source_key   pg_catalog.text,
  digest       pg_catalog.text,
  follows      pg_catalog.uuid,
  asked        pg_catalog.text generated always as (case when follows is not null then 'asked' end) stored,
  about        pg_catalog.text,
  screened_by  pg_catalog.uuid not null,
  screened_at  pg_catalog.timestamptz not null,
  constraint screenings_number_key unique (number),
  constraint screenings_answer_key unique (id, answer),
  constraint screenings_kind_key unique (id, what, answer),
  constraint screenings_run_key unique (run_id),
  constraint screenings_ruling_at_fkey foreign key (ruling_at) references os.rulings (number) on delete restrict,
  constraint screenings_company_fkey foreign key (company_id) references os.companies (id) on delete restrict,
  constraint screenings_client_fkey foreign key (company_id, client_id) references os.clients (company_id, id) on delete restrict,
  constraint screenings_job_fkey foreign key (company_id, job_id) references os.jobs (company_id, id) on delete restrict,
  constraint screenings_job_own_fkey foreign key (job_id, own) references os.jobs (id, own) on delete restrict,
  constraint screenings_job_client_fkey foreign key (job_id, client_id) references os.jobs (id, client_id) on delete restrict,
  constraint screenings_run_fkey foreign key (job_id, part_id, run_id)
    references os.runs (job_id, part_id, id) on delete restrict,
  constraint screenings_source_fkey foreign key (source_id) references os.message_sources (id) on delete restrict,
  constraint screenings_follows_fkey foreign key (follows, asked) references os.screenings (id, answer) on delete restrict,
  constraint screenings_actor_fkey foreign key (screened_by) references os.principals (id) on delete restrict,
  constraint screenings_time_check check (pg_catalog.isfinite(screened_at)),
  constraint screenings_what_check check (what in ('brief', 'part')),
  constraint screenings_answer_check check (answer in ('passed', 'allowed', 'refused', 'asked')),
  constraint screenings_shape_check check (
    (follows is not null) = (answer = 'allowed') and
    case what
      when 'brief' then
        (job_id is not null) = (answer in ('passed', 'allowed')) and
        part_id is null and run_id is null and about is null and
        came_through is not null and came_through in ('client', 'ceo', 'clock', 'revenue', 'owner') and
        (source_id is not null) = (came_through = 'client') and
        source_key is not null and pg_catalog.octet_length(source_key) between 1 and 1000 and
        source_key collate pg_catalog."C" !~ E'[\\u0001-\\u001f\\u007f-\\u009f\\u2028\\u2029]' and
        digest is not null and digest collate pg_catalog."C" ~ '^[0-9a-f]{64}$'
      when 'part' then
        job_id is not null and part_id is not null and run_id is not null and answer in ('passed', 'asked') and
        came_through is null and source_id is null and source_key is null and digest is null and
        (about is not null) = (answer = 'asked') and
        (about is null or (pg_catalog.char_length(about) between 1 and 300 and
          about collate pg_catalog."C" !~ E'[\\u0001-\\u001f\\u007f-\\u009f\\u2028\\u2029\\U000e0000-\\U000e007f]' and
          (pg_catalog.left(about, 1) || pg_catalog.right(about, 1)) collate pg_catalog."C" !~ E'[\\u0020\\u00a0\\u00ad\\u061c\\u1680\\u180e\\u2000-\\u200f\\u202a-\\u202f\\u205f-\\u206f\\u3000\\ufeff]'))
      else true
    end)
);
comment on table os.screenings is 'one judgement of one subject, with the number of the last ruling then written';
create unique index screenings_one_brief_idx on os.screenings (job_id) where what = 'brief';
create index screenings_job_idx on os.screenings (job_id);
create index screenings_message_idx on os.screenings (came_through, source_id, source_key, digest);

create table os.screening_rulings (
  screening_id pg_catalog.uuid not null,
  ruling_id    pg_catalog.uuid not null,
  what         pg_catalog.text not null,
  answer       pg_catalog.text not null,
  term         pg_catalog.int4,
  primary key (screening_id, ruling_id),
  constraint screening_rulings_screening_fkey foreign key (screening_id, what, answer)
    references os.screenings (id, what, answer) on delete restrict,
  constraint screening_rulings_ruling_fkey foreign key (ruling_id) references os.rulings (id) on delete restrict,
  constraint screening_rulings_term_fkey foreign key (ruling_id, term)
    references os.ruling_terms (ruling_id, number) on delete restrict,
  constraint screening_rulings_term_check check ((term is not null) = (what = 'brief'))
);
comment on table os.screening_rulings is 'which versions spoke and, for a brief, which term by number alone';

create table os.screening_answers (
  screening_id pg_catalog.uuid primary key,
  asked        pg_catalog.text not null,
  allowed      pg_catalog.bool not null,
  words        pg_catalog.text,
  decided_by   pg_catalog.uuid not null,
  decided_at   pg_catalog.timestamptz not null,
  constraint screening_answers_asked_check check (asked = 'asked'),
  constraint screening_answers_screening_fkey foreign key (screening_id, asked)
    references os.screenings (id, answer) on delete restrict,
  constraint screening_answers_actor_fkey foreign key (decided_by) references os.principals (id) on delete restrict,
  constraint screening_answers_words_check check (
    (allowed or words is not null) and (words is null or (pg_catalog.char_length(words) between 1 and 1000 and
      words collate pg_catalog."C" !~ E'[\\U000e0000-\\U000e007f]' and
      words collate pg_catalog."C" ~ E'[^\\u0001-\\u001f\\u007f-\\u009f\\u2028\\u2029\\u0020\\u00a0\\u00ad\\u061c\\u1680\\u180e\\u2000-\\u200f\\u202a-\\u202f\\u205f-\\u206f\\u3000\\ufeff]'))),
  constraint screening_answers_time_check check (pg_catalog.isfinite(decided_at))
);
comment on table os.screening_answers is 'the CEO''s answer to one question, binding only for that subject';

create trigger rulings_kept before update or delete or truncate on os.rulings
  for each statement execute function os.fn_keep();
alter table os.rulings enable always trigger rulings_kept;
create trigger rulings_signed after insert on os.rulings
  for each row execute function os.fn_ruling_signed();
alter table os.rulings enable always trigger rulings_signed;

create trigger ruling_terms_kept before update or delete or truncate on os.ruling_terms
  for each statement execute function os.fn_keep();
alter table os.ruling_terms enable always trigger ruling_terms_kept;
create trigger ruling_terms_signed after insert on os.ruling_terms
  for each row execute function os.fn_ruling_signed();
alter table os.ruling_terms enable always trigger ruling_terms_signed;

create trigger screenings_kept before update or delete or truncate on os.screenings
  for each statement execute function os.fn_keep();
alter table os.screenings enable always trigger screenings_kept;

create trigger screening_rulings_kept before update or delete or truncate on os.screening_rulings
  for each statement execute function os.fn_keep();
alter table os.screening_rulings enable always trigger screening_rulings_kept;

create trigger screening_answers_kept before update or delete or truncate on os.screening_answers
  for each statement execute function os.fn_keep();
alter table os.screening_answers enable always trigger screening_answers_kept;

-- An answer has one first entry and a chain of replacements. No run writes one.
alter table os.desk_entries
  drop constraint desk_entries_kind_check,
  add constraint desk_entries_kind_check check (
    kind in ('brief', 'terms', 'card', 'answer', 'plan', 'decision', 'spec', 'result', 'handover', 'note', 'open_item')),
  drop constraint desk_entries_run_check,
  add constraint desk_entries_run_check check (
    ((run_id is null and from_part_id is null and kind in ('brief', 'terms', 'card', 'answer', 'spec')) or
     (run_id is not null and from_part_id is not null and kind not in ('brief', 'terms', 'card', 'answer'))) and
    (kind not in ('result', 'handover') or from_part_id is not distinct from part_id) and
    (kind <> 'note' or closes or from_part_id is distinct from part_id)),
  drop constraint desk_entries_body_check,
  add constraint desk_entries_body_check check (
    (body is not null or kind not in ('brief', 'terms', 'answer', 'plan', 'spec')) and
    (body is null or body collate pg_catalog."C" ~ E'[^\\u0001-\\u001f\\u007f-\\u009f\\u2028\\u2029\\u0020\\u00a0\\u00ad\\u061c\\u1680\\u180e\\u2000-\\u200f\\u202a-\\u202f\\u205f-\\u206f\\u3000\\ufeff]'));
alter table os.desk_reads
  drop constraint desk_reads_shape_check,
  add constraint desk_reads_shape_check check (
    (entry is not null) = (what = 'entry') and (section is not null) = (what = 'headlines') and
    (budget is not null) = (what = 'slice') and (left_out is not null) = (what = 'slice') and
    id >= 0 and desk_at >= 0 and entries >= 0 and characters >= 0 and
    (entry is null or entry between 0 and desk_at) and
    (section is null or section in ('spec', 'answer', 'card', 'brief', 'terms', 'decision', 'plan', 'handover', 'check_note',
                                   'input', 'own_result', 'own_note', 'note', 'open_item', 'result', 'all')) and
    (budget is null or budget >= 0) and (left_out is null or left_out >= 0));
create unique index desk_entries_one_answer_idx on os.desk_entries (job_id) where kind = 'answer' and replaces is null;

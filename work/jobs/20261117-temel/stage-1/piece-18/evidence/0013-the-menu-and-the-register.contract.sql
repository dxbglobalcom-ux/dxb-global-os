-- The holding's shape, what work is offered and with what (PLAN.md §2 D, §2 G, §2 M, §4): the job-type menu, each
-- type's book, and the model register. All three are the holding's — no row carries a company — and all three are
-- his policy: no vocabulary file owns them, a row is seeded once by the schema file of the piece that brings what it
-- describes, and from then on the database is the truth. This file seeds none.
-- A job type is a row of the menu with its card's name in both locales and the seat role that owns every job of the
-- type — its master; several types may have one owner. A book is one signed version of a job type's book: where
-- its text lies and the hash of that text; a job pins the version it started on, under a key that carries the type,
-- so a later table is refused a book of another type. What a book needs is named row by row — tools, the only need
-- that has rows yet. A model is a row of the register under its maker, known by the maker's own name for it, with
-- its status and its tier — the rank in which a floor is said and "equal" and "weaker" are judged, given with gaps
-- and empty until the model has been measured; an active model has one.
-- No role is granted anything on these tables: they are reached through doors, and this file brings none.
set local role os_owner;

create table os.job_types (
  id                 uuid primary key,
  slug               text not null unique,
  name_en            text not null,
  name_tr            text not null,
  owner_seat_role_id uuid not null references os.seat_roles (id),
  constraint job_types_slug_check check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  constraint job_types_name_en_check check (name_en <> '' and name_en !~ '^[[:space:]]|[[:space:]]$'),
  constraint job_types_name_tr_check check (name_tr <> '' and name_tr !~ '^[[:space:]]|[[:space:]]$')
);
comment on table os.job_types is 'the job-type menu: a row per kind of job the holding takes, named in both locales, with the seat role that owns its jobs';

-- The book in force for a job type is its row with the highest version; a version is a row from the day it is
-- signed. Its path is relative to the repository's root, names one file, and is no other version's.
create table os.books (
  id          uuid primary key,
  job_type_id uuid not null references os.job_types (id),
  version     integer not null,
  path        text not null,
  hash        text not null,
  constraint books_job_type_version_key unique (job_type_id, version),
  constraint books_id_job_type_key unique (id, job_type_id),
  constraint books_path_key unique (path),
  constraint books_version_check check (version > 0),
  constraint books_path_check check (path ~ '^[^/[:space:]]+(/[^/[:space:]]+)*$' and path !~ '(^|/)\.\.?(/|$)'),
  constraint books_hash_check check (hash ~ '^[0-9a-f]{64}$')
);
comment on table os.books is 'a job type''s book, one row per signed version: where its text lies and the hash of that text';

create table os.book_tools (
  book_id uuid not null references os.books (id),
  tool_id uuid not null references os.tools (id),
  constraint book_tools_pkey primary key (book_id, tool_id)
);
comment on table os.book_tools is 'the tools a version of a book names as what it needs';

create table os.model_makers (
  id   uuid primary key,
  slug text not null unique,
  constraint model_makers_slug_check check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$')
);
comment on table os.model_makers is 'the companies whose models the holding may run: a maker is a row';

create table os.models (
  id        uuid primary key,
  maker_id  uuid not null references os.model_makers (id),
  maker_ref text not null,
  status    text not null,
  tier      integer,
  constraint models_maker_ref_key unique (maker_id, maker_ref),
  constraint models_ref_check check (maker_ref <> '' and maker_ref !~ '[[:space:]]'),
  constraint models_status_check check (status in ('testing', 'active', 'banned', 'retired')),
  constraint models_tier_check check (tier > 0),
  constraint models_active_check check (status <> 'active' or tier is not null)
);
comment on table os.models is 'the model register: a model under its maker, by the maker''s own name for it, with its status and its tier';

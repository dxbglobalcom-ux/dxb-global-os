-- The holding's shape, first half (PLAN.md §2 B): the holding's own companies, and everyone outside it that it deals
-- with by name. A company is the holding itself (one row), a legal company or a brand; which legal company contracts
-- and is paid for a brand or for the holding is a dated fact of its own.
-- A party is one row in the holding per outside person or organisation: its key is its identity, and a name decides
-- nothing — two people of one name are two rows. What a company has with a party is a relationship, a dated row with
-- its kind; the client relationship is one per company and party, never ends, and stands a second time as a row of
-- os.clients under the same key, so that every client column of every later table points at one place with the
-- company in the key; neither row stands without the other once its transaction ends. A contact is a party's person
-- and speaks for it only under an authority that names one relationship. A person's own data sits in columns an
-- erasure can blank while the row stays. Nothing here says that a client has a deal: its state is read from deals
-- and commitments, which later files bring. No role is granted anything on these tables: they are reached through
-- doors, and this file brings none.
set local role os_owner;

create table os.companies (
  id           uuid primary key,
  slug         text not null unique,
  name         text not null,
  kind         text not null,
  currency     text,
  jurisdiction text,
  constraint companies_id_kind_key unique (id, kind),
  constraint companies_kind_check check (kind in ('holding', 'legal', 'brand')),
  constraint companies_slug_check check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  constraint companies_name_check check (name <> '' and name !~ '^[[:space:]]|[[:space:]]$'),
  constraint companies_currency_check check (currency ~ '^[A-Z]{3}$'),
  constraint companies_jurisdiction_check check (jurisdiction ~ '^[A-Z]{2}(-[A-Z0-9]{1,3})?$'),
  constraint companies_legal_check check (kind <> 'legal' or (currency is not null and jurisdiction is not null))
);
create unique index companies_one_root on os.companies (kind) where kind = 'holding';
comment on table os.companies is 'the holding''s own units: the holding itself, one row, and each legal company and each brand of it';

-- The fact in force on a day is the row with the latest starts_on not after it; a row that names no legal company
-- says that from that day none does. One row per company and day: two homes at once cannot be written.
create table os.company_legal_homes (
  company_id       uuid not null,
  company_kind     text not null,
  starts_on        date not null,
  legal_company_id uuid,
  legal_kind       text not null default 'legal',
  constraint company_legal_homes_pkey primary key (company_id, starts_on),
  constraint company_legal_homes_company_fkey foreign key (company_id, company_kind) references os.companies (id, kind),
  constraint company_legal_homes_legal_fkey foreign key (legal_company_id, legal_kind) references os.companies (id, kind),
  constraint company_legal_homes_company_kind_check check (company_kind in ('holding', 'brand')),
  constraint company_legal_homes_legal_kind_check check (legal_kind = 'legal'),
  constraint company_legal_homes_starts_check check (isfinite(starts_on))
);
comment on table os.company_legal_homes is 'which legal company contracts, invoices and is paid for a brand or for the holding, from which day';

create table os.parties (
  id        uuid primary key,
  kind      text not null,
  name      text,
  erased_at timestamptz,
  constraint parties_kind_check check (kind in ('person', 'organisation')),
  constraint parties_name_check check (name <> '' and name !~ '^[[:space:]]|[[:space:]]$'),
  constraint parties_erased_check check ((name is null) = (erased_at is not null))
);
comment on table os.parties is 'everyone outside the holding that it deals with by name: one row per person or organisation, whichever of its companies meets it';

create table os.relationship_kinds (
  slug text primary key,
  constraint relationship_kinds_slug_check check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$')
);
comment on table os.relationship_kinds is 'vocabulary: what a company of the holding can have with a party';

create table os.relationships (
  id         uuid primary key,
  company_id uuid not null references os.companies (id),
  party_id   uuid not null references os.parties (id),
  kind       text not null references os.relationship_kinds (slug),
  client_id  uuid,
  starts_at  timestamptz not null default now(),
  ends_at    timestamptz,
  constraint relationships_id_party_key unique (id, party_id),
  constraint relationships_client_key unique (id, company_id, party_id, kind),
  constraint relationships_finite_check check (isfinite(starts_at) and isfinite(ends_at)),
  constraint relationships_ends_check check (ends_at > starts_at),
  constraint relationships_client_check check (kind <> 'client' or ends_at is null),
  constraint relationships_client_id_check check (
    case
      when kind = 'client' then client_id is not null and client_id = id
      else client_id is null
    end)
);
create unique index relationships_one_open on os.relationships (company_id, party_id, kind) where ends_at is null;
comment on table os.relationships is 'what a company has with a party: dated rows by kind, one open at a time for a kind, several kinds side by side';

create table os.clients (
  id         uuid primary key,
  company_id uuid not null,
  party_id   uuid not null,
  kind       text not null default 'client',
  constraint clients_company_id_key unique (company_id, id),
  constraint clients_relationship_fkey foreign key (id, company_id, party_id, kind)
    references os.relationships (id, company_id, party_id, kind),
  constraint clients_kind_check check (kind = 'client')
);
alter table os.relationships add constraint relationships_client_fkey
  foreign key (client_id) references os.clients (id) deferrable initially deferred;
comment on table os.clients is 'the client relationship, one per company and party, under the relationship''s own key: the row every client column points at';

create table os.contacts (
  id        uuid primary key,
  party_id  uuid not null references os.parties (id),
  name      text,
  email     text,
  erased_at timestamptz,
  constraint contacts_id_party_key unique (id, party_id),
  constraint contacts_party_email_key unique (party_id, email),
  constraint contacts_name_check check (name <> '' and name !~ '^[[:space:]]|[[:space:]]$'),
  constraint contacts_email_check check (email ~ '^[^@[:space:]]+@[^@[:space:]]+$' and email !~ '[A-Z]'),
  constraint contacts_erased_check check (
    case
      when erased_at is null then name is not null
      else name is null and email is null
    end)
);
comment on table os.contacts is 'a party''s people';

create table os.contact_authorities (
  id              uuid primary key,
  contact_id      uuid not null,
  relationship_id uuid not null,
  party_id        uuid not null,
  starts_at       timestamptz not null default now(),
  ends_at         timestamptz,
  constraint contact_authorities_contact_fkey foreign key (contact_id, party_id) references os.contacts (id, party_id),
  constraint contact_authorities_relationship_fkey foreign key (relationship_id, party_id)
    references os.relationships (id, party_id),
  constraint contact_authorities_id_relationship_key unique (id, relationship_id),
  constraint contact_authorities_finite_check check (isfinite(starts_at) and isfinite(ends_at)),
  constraint contact_authorities_ends_check check (ends_at > starts_at)
);
create unique index contact_authorities_one_open on os.contact_authorities (contact_id, relationship_id) where ends_at is null;
comment on table os.contact_authorities is 'which contact may speak for its party, in which one relationship, from when to when';

insert into os.companies (id, slug, name, kind) values
  ('00000000-0000-4000-8000-000000000101', 'dxb-global', 'DxB Global', 'holding');

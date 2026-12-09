-- The holding's shape, second half (PLAN.md §2 B): the accounts. A channel is one real account or front on a
-- platform — a site, a store, a social account, a mailbox, a number, an advertising or a payment account — and is one
-- row in the holding however many of its companies use it, known by its platform and the platform's own stable name
-- for it. Its holder is whose account it is: a company of the holding, or a party — a client, a partner, the person
-- in whose name it was opened. Who may use it is a row of its own, a channel's use: which company, for which of its
-- clients or for the company's own work, said as such, as what, from when to when. Every later door takes its reach
-- from the use and never from the holder. No credential stands in a row. Who pays an account's bill, who collects on
-- it and who the seller of record is are not columns here: they are dated facts beside the use, with the money
-- records. No role is granted anything on these tables, and this file brings no door.
set local role os_owner;

create table os.platforms (
  slug text primary key,
  constraint platforms_slug_check check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$')
);
comment on table os.platforms is 'vocabulary: where an account can stand';

create table os.channel_kinds (
  slug text primary key,
  constraint channel_kinds_slug_check check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$')
);
comment on table os.channel_kinds is 'vocabulary: what an account is for';

-- An address and a domain carry no capital letter of A to Z, so that one mailbox cannot stand twice under two cases;
-- another platform's own name for an account is kept as that platform spells it.
create table os.channels (
  id                uuid primary key,
  platform          text not null references os.platforms (slug),
  platform_ref      text not null,
  kind              text not null references os.channel_kinds (slug),
  country           text,
  holder_company_id uuid references os.companies (id),
  holder_party_id   uuid references os.parties (id),
  constraint channels_account_key unique (platform, platform_ref),
  constraint channels_ref_check check (platform_ref <> '' and platform_ref !~ '[[:space:]]'),
  constraint channels_ref_case_check check (platform not in ('mail', 'web') or platform_ref !~ '[A-Z]'),
  constraint channels_country_check check (country ~ '^[A-Z]{2}$'),
  constraint channels_holder_check check (num_nonnulls(holder_company_id, holder_party_id) = 1)
);
comment on table os.channels is 'one real account or front on a platform, one row in the holding, with whose account it is';

create table os.channel_uses (
  id         uuid primary key,
  channel_id uuid not null references os.channels (id),
  company_id uuid not null references os.companies (id),
  serves     text not null,
  client_id  uuid,
  role       text not null,
  starts_at  timestamptz not null default now(),
  ends_at    timestamptz,
  constraint channel_uses_company_id_key unique (company_id, id),
  constraint channel_uses_client_fkey foreign key (company_id, client_id) references os.clients (company_id, id),
  constraint channel_uses_serves_check check (serves in ('client', 'own')),
  constraint channel_uses_client_check check ((serves = 'client') = (client_id is not null)),
  constraint channel_uses_role_check check (role in ('owner', 'manager', 'staff', 'reader')),
  constraint channel_uses_finite_check check (isfinite(starts_at) and isfinite(ends_at)),
  constraint channel_uses_ends_check check (ends_at > starts_at)
);
create unique index channel_uses_one_open on os.channel_uses (channel_id, company_id, client_id) nulls not distinct where ends_at is null;
comment on table os.channel_uses is 'which company uses a channel, for which of its clients or for its own work, as what, from when to when';

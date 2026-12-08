-- Who acts (PLAN.md §2 C): one row for everyone and everything that can act in the holding — a human, a resident
-- service, an agent, someone outside. A row says what it stands for: a service stands for the database login its
-- process comes in with; a human for a sign-in of the platform, which the install binds and no file knows. An agent
-- and someone outside stand for rows of tables that do not exist yet: until the file that brings those tables
-- rewrites the rule, such a row is refused — a principal that stands for nothing is nobody's to make.
-- One row is the CEO's, and only a human's can be. The door fn_actor() (db/functions) answers a session's principal
-- from here. The rows are data, not a vocabulary. No role is granted anything on the table: it is reached through
-- doors. The five rows are born here under fixed keys — the CEO, his sign-in empty until the install binds it, the
-- three resident services and the read login, which are older than this table.
set local role os_owner;
create table os.principals (
  id      uuid primary key,
  kind    text not null,
  login   text unique,
  sign_in uuid unique,
  is_ceo  boolean not null default false,
  constraint principals_kind_check check (kind in ('human', 'service', 'agent', 'external')),
  constraint principals_stands_for_check check (
    case kind
      when 'service' then login is not null and sign_in is null
      when 'human' then login is null
      else false
    end),
  constraint principals_login_check check (login <> ''),
  constraint principals_ceo_check check (kind = 'human' or not is_ceo)
);
create unique index principals_one_ceo on os.principals (is_ceo) where is_ceo;
comment on table os.principals is 'who acts: a row for each human, service, agent and outsider, saying what it stands for';
insert into os.principals (id, kind, login, is_ceo) values
  ('00000000-0000-4000-8000-000000000001', 'human', null, true),
  ('00000000-0000-4000-8000-000000000011', 'service', 'os_engine', false),
  ('00000000-0000-4000-8000-000000000012', 'service', 'os_executor', false),
  ('00000000-0000-4000-8000-000000000013', 'service', 'os_intake', false),
  ('00000000-0000-4000-8000-000000000014', 'service', 'os_reader', false);

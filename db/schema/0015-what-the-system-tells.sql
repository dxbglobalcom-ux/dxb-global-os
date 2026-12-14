-- What the system tells (PLAN.md §2 A, §2 E, N.2). An event is one row for one happening a door records — a change
-- of state, or something his eye is asked for — written in that door's transaction through the one writer
-- os.fn_event() (db/functions/fn_event.sql; its "look" is os.fn_look()'s, db/functions/fn_look.sql; both from the
-- same commit, and nothing here rests on either, so neither has a first form). Its type is a word of the closed
-- catalogue, a vocabulary the code owns (db/reference/event_types.json): a word arrives with the door that writes it,
-- and this file brings no door — the catalogue starts empty. An event says who acted, in whose company and for which
-- of its clients where it has them, a small flat payload without content, and what became of the "look" it sent.
-- An alert is a row that names the event his eye is asked for: what is wrong, where and when are that event's.
-- A log is kept by the one guard every later log is given: os.fn_keep(), in its first form, which is its whole form
-- (db/functions/fn_keep.sql): on os.events an UPDATE, a DELETE and a TRUNCATE are refused for everyone, the owner
-- included; an alert may change — it will be assigned and muted — and never leaves, and what it names is fixed.
-- The job, the part and the run of an event arrive with their tables, as columns over the rows that stand.
-- No role is granted anything on these tables: they are reached through doors, and this file brings none.
set local role os_owner;

create function os.fn_keep() returns pg_catalog.trigger
  language plpgsql security definer set search_path = pg_catalog, pg_temp
as $guard$
begin
  if TG_WHEN <> 'BEFORE' or TG_LEVEL <> 'STATEMENT' or TG_OP not in ('UPDATE', 'DELETE', 'TRUNCATE') then
    raise exception 'os.fn_keep: the trigger % on %.% is no BEFORE trigger of the statement on UPDATE, DELETE or TRUNCATE',
      TG_NAME, TG_TABLE_SCHEMA, TG_TABLE_NAME using errcode = 'trigger_protocol_violated';
  end if;
  raise exception 'os.fn_keep: %.% keeps what is written: % is refused', TG_TABLE_SCHEMA, TG_TABLE_NAME, TG_OP
    using errcode = 'restrict_violation';
end
$guard$;
revoke all on function os.fn_keep() from public;
comment on function os.fn_keep() is 'guard: the statement its trigger names — UPDATE, DELETE, TRUNCATE — is refused for everyone';

create table os.event_types (
  slug text primary key,
  constraint event_types_slug_check check (slug ~ '^[a-z][a-z0-9]*(_[a-z0-9]+)*(\.[a-z][a-z0-9]*(_[a-z0-9]+)*)+$')
);
comment on table os.event_types is 'vocabulary: the closed catalogue of what an event can say has happened';

create table os.events (
  id          bigint generated always as identity primary key,
  happened_at timestamptz not null default clock_timestamp(),
  type        text not null references os.event_types (slug),
  actor_id    uuid not null references os.principals (id) on delete restrict,
  company_id  uuid references os.companies (id),
  client_id   uuid,
  payload     jsonb not null,
  look_failed text,
  constraint events_client_fkey foreign key (company_id, client_id) references os.clients (company_id, id),
  constraint events_client_check check (client_id is null or company_id is not null),
  constraint events_happened_at_check check (isfinite(happened_at)),
  constraint events_payload_check check (
    case
      when jsonb_typeof(payload) = 'object'
        then not jsonb_path_exists(payload, 'strict $.* ? (@.type() == "object" || @.type() == "array")')
         and not jsonb_path_exists(payload, 'strict $.* ? (@.type() == "string" && @ like_regex ".{65}" flag "s")')
         and octet_length(payload::text) <= 1024
      else false
    end),
  constraint events_look_failed_check check (look_failed ~ '^[0-9A-Z]{5}$')
);
comment on table os.events is 'what happened: one row for one happening a door records, kept whole for everyone — a gap in its numbers is a door that was undone, never a row removed';

create trigger events_kept before update or delete or truncate on os.events
  for each statement execute function os.fn_keep();
alter table os.events enable always trigger events_kept;

create table os.alerts (
  id       uuid primary key,
  event_id bigint not null references os.events (id),
  constraint alerts_event_id_key unique (event_id)
);
comment on table os.alerts is 'what his eye is asked for: an alert names the one event it was raised for, and never leaves';

create trigger alerts_kept before delete or truncate on os.alerts
  for each statement execute function os.fn_keep();
alter table os.alerts enable always trigger alerts_kept;

create trigger alerts_fixed after update on os.alerts
  for each row execute function os.fn_fixed('id', 'event_id');
alter table os.alerts enable always trigger alerts_fixed;

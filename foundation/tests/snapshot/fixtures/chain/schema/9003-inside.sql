-- The snapshot's fixture chain (piece 6a, SPEC §6), inside os: one of each kind the text must read, made as the
-- owner. All the real chain's schema files stand before it, byte for byte. Kept as small as SPEC §6 allows: every
-- object here is a line or more of expected/fixture.snapshot.txt, written by hand.
set local role os_owner;
create table os.kinds (
  name text primary key,
  label text not null,
  weight double precision not null
);
comment on table os.kinds is 'vocabulary: kinds of parts';
create table os.widgets (
  id bigint generated always as identity (start with 10 increment by 10) primary key,
  code text not null,
  qty integer not null default 1 constraint widgets_qty_check check (qty > 0),
  ratio4 real default 0.1,
  ratio8 double precision default 1e-7,
  amount numeric(12,4) default 1.0/3,
  kind text references os.kinds (name) on delete restrict
) with (fillfactor = 90, autovacuum_enabled = false);
comment on table os.widgets is E'parts of the fixture,\nin two lines';
create index widgets_kind_idx on os.widgets (kind) where qty > 1;
create sequence os.ticket_seq start 100 increment 5 cache 1;
-- The trigger's function, in a first form so the trigger can stand: functions/widgets_touch.sql holds it.
create function os.widgets_touch() returns trigger language plpgsql as $$ begin return new; end $$;
create trigger widgets_touch before insert or update on os.widgets for each row execute function os.widgets_touch();
alter table os.widgets enable row level security;
alter table os.widgets force row level security;
create policy widgets_read on os.widgets for select to os_reader using (qty > 0);
create policy widgets_write on os.widgets as restrictive for insert to os_engine with check (code <> '');
create view os.widgets_view as select id, ratio8 * 2 as twice from os.widgets where qty > 0;
create type os.mood as enum ('calm', 'busy');
create domain os.code as text check (value ~ '^[A-Z]');
create collation os.bytes (provider = libc, locale = 'C');
grant usage on schema os to os_engine, os_intake, os_reader;
grant select on os.widgets to os_reader;
grant insert on os.widgets to os_engine with grant option;
grant update (qty) on os.widgets to os_intake;
grant usage on sequence os.ticket_seq to os_engine;
grant usage on type os.mood to os_reader;
-- Last, so that it reaches no object made above.
alter default privileges in schema os grant select on tables to os_reader;

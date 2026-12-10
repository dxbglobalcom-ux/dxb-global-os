begin;
set local role os_owner;
create table os.liveness (
  part       text primary key,
  login      name not null unique,
  beats      bigint not null default 0,
  last_beat  timestamptz,
  last_note  text,
  seen       text
);
insert into os.liveness (part, login) values ('engine', 'os_engine'), ('executor', 'os_executor'), ('intake', 'os_intake');
create function os.liveness_beat(note text default null) returns text
  language plpgsql security definer set search_path = '' as $f$
declare
  n integer;
  saw text := pg_catalog.concat_ws(' | ',
    'session_user=' || session_user,
    'current_user=' || current_user,
    'pg_catalog.session_user()=' || pg_catalog.session_user(),
    'role=' || pg_catalog.current_setting('role'));
begin
  update os.liveness
     set beats = beats + 1, last_beat = pg_catalog.clock_timestamp(), last_note = note, seen = saw
   where login = session_user;
  get diagnostics n = row_count;
  return saw || ' | rows=' || n;
end $f$;
commit;
select c.oid::regclass, c.relowner::regrole, c.relacl from pg_class c where c.oid = 'os.liveness'::regclass;
select p.oid::regprocedure, p.proowner::regrole, p.prosecdef, p.proconfig, p.proacl from pg_proc p where p.pronamespace = 'os'::regnamespace;

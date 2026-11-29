-- A resident process says it is alive: the row whose login is the login of the calling session is marked observed
-- now, answering, with no failure. The caller names nothing — session_user is the role the session logged in as,
-- which a definer function does not change and a service login cannot set — so a process writes its own row and
-- no other. A login that has no row is refused: a beat that wrote nothing would be taken for life.
-- It runs with the owner's rights, names every relation and every type with its schema, and searches the temporary
-- schema last: a name left bare would be looked for in the caller's temporary schema first.
create or replace function os.liveness_beat() returns pg_catalog.void
  language plpgsql security definer set search_path = pg_catalog, pg_temp
as $door$
begin
  update os.liveness
     set observed_at = pg_catalog.clock_timestamp(), observed = 'answers', failure = null
   where login = session_user;
  if not found then
    raise exception 'liveness_beat: the login % has no row in os.liveness', session_user
      using errcode = 'no_data_found';
  end if;
end
$door$;
revoke all on function os.liveness_beat() from public;
grant execute on function os.liveness_beat() to os_engine, os_executor, os_intake;
comment on function os.liveness_beat() is 'door: a resident process marks its own row observed, answering';

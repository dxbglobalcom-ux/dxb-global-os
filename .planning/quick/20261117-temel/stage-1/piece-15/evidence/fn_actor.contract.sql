-- Who is calling (PLAN.md §2 C): the principal of the calling session, or nobody. A resident service is known by
-- the login its session came in with — session_user, which a definer function does not change and a login cannot
-- set. Nothing a caller can say or set is read: no argument, no setting, no claim of a token — so no code path
-- makes a session someone else. A session of any other login is nobody here, and the answer is NULL; how his
-- sign-in reaches a door is taught to this door by the piece that builds that way, from what it measures.
-- It runs with the owner's rights, names every relation and every type with its schema, and searches the temporary
-- schema last: a name left bare would be looked for in the caller's temporary schema first.
create or replace function os.fn_actor() returns pg_catalog.uuid
  language sql stable security definer set search_path = pg_catalog, pg_temp
as $door$
  select p.id from os.principals p where p.login = session_user
$door$;
revoke all on function os.fn_actor() from public;
grant execute on function os.fn_actor() to os_engine, os_executor, os_intake;
comment on function os.fn_actor() is 'door: the principal of the calling session, or nobody';

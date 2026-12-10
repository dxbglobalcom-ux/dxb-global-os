-- His sign-in, and the way to a door (PLAN.md §2 A, §2 C). One human signs in — he. What a token says reaches the
-- database only through the platform's own two logins: the data API's, and the broadcast service's. This file opens
-- that one way and nothing beside it:
--   the role every signed-in client is given may enter the schema os — it holds nothing there but what a door's own
--   file grants it, and no table;
--   os.fn_is_ceo(), the one question a rule may ask of a signed-in client, in its first form: closed — it answers
--   false to everyone until the functions pass of the same run gives it its body (db/functions/fn_is_ceo.sql, from
--   the same commit; on a clean build os.fn_actor() does not stand yet while this file runs);
--   the data API serves the schema os and no other — public, with the platform's default grants, is no longer
--   reachable over HTTP;
--   the time a signed-in client's statement may run is said here, by name, instead of being whatever the platform
--   ships;
--   a private os: topic is read by him alone, not by every signed-in client.
-- The anonymous role and the platform's admin role are given nothing: they are refused at the schema.
set local role os_owner;
grant usage on schema os to authenticated;
create function os.fn_is_ceo() returns pg_catalog.bool
  language sql stable security definer set search_path = pg_catalog, pg_temp
as $door$
  select false
$door$;
revoke all on function os.fn_is_ceo() from public;
grant execute on function os.fn_is_ceo() to authenticated;
comment on function os.fn_is_ceo() is 'door: whether the calling session is the CEO''s — true or false, never nothing';
reset role;
alter role authenticator set pgrst.db_schemas = 'os';
alter role authenticated set statement_timeout = '8s';
alter policy os_broadcast_read on realtime.messages
  using (realtime.topic() like 'os:_%' and extension = 'broadcast' and os.fn_is_ceo());
notify pgrst, 'reload config';
notify pgrst, 'reload schema';

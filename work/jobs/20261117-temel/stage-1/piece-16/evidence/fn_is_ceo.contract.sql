-- Whether the calling session is the CEO's (PLAN.md §2 A: a read rule admits his principal, not "every signed-in
-- client"). It asks os.fn_actor() who is calling and answers true only for the one row flagged as his; for nobody,
-- and for every other principal, false — never nothing, so a rule that uses it cannot fall through a comparison.
-- It takes no argument and reads no setting itself; what may be believed of a session is fn_actor's alone.
-- The role of a signed-in client may call it: the broadcast's read rule runs as that role, and his screen asks it.
create or replace function os.fn_is_ceo() returns pg_catalog.bool
  language sql stable security definer set search_path = pg_catalog, pg_temp
as $door$
  select exists (select 1 from os.principals p where p.id = os.fn_actor() and p.is_ceo)
$door$;
revoke all on function os.fn_is_ceo() from public;
grant execute on function os.fn_is_ceo() to authenticated;
comment on function os.fn_is_ceo() is 'door: whether the calling session is the CEO''s — true or false, never nothing';

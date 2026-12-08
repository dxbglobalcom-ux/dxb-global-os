-- Who is calling (PLAN.md §2 C): the principal of the calling session, or nobody.
-- A resident service is known by the login its session came in with — session_user, which a definer function does
-- not change and a login cannot set.
-- A human is known by a sign-in, and a sign-in reaches the database only as what the platform's own two logins say
-- of a token they verified (measured, stage-1/piece-16/MEASURED.md §C, §D): the data API's login (authenticator) and
-- the broadcast service's (supabase_admin on the bench) switch the session's role to authenticated and set
-- request.jwt.claims for the one transaction. Every login can set that setting for itself; no other login can make
-- its session one of those two. So a claim is read only when the session's login is one of the two AND its role is
-- authenticated AND the claim's own role is authenticated — and only request.jwt.claims is read, never the older
-- request.jwt.claim.sub. The two CASEs keep that order: nothing a session said is parsed unless the session is the
-- platform's. A session of any other login that is no service's is nobody, whatever it set.
-- What this believes, said plainly: whoever holds one of those two logins' passwords, or the platform's signing
-- secret, speaks for any sign-in. Their custody is the install's (PLAN.md §12).
-- No code path sets a claim to become someone: this door reads, and nothing of os writes those settings.
-- It runs with the owner's rights, names every relation and every type with its schema, and searches the temporary
-- schema last: a name left bare would be looked for in the caller's temporary schema first.
create or replace function os.fn_actor() returns pg_catalog.uuid
  language sql stable security definer set search_path = pg_catalog, pg_temp
as $door$
  select coalesce(
    (select p.id from os.principals p where p.login = session_user),
    (select p.id from os.principals p
      where p.kind = 'human'
        and p.sign_in::pg_catalog.text = case
              when session_user in ('authenticator', 'supabase_admin')
               and current_setting('role', true) = 'authenticated'
              then case
                when (nullif(current_setting('request.jwt.claims', true), '')::pg_catalog.jsonb ->> 'role') = 'authenticated'
                then nullif(current_setting('request.jwt.claims', true), '')::pg_catalog.jsonb ->> 'sub'
              end
            end))
$door$;
revoke all on function os.fn_actor() from public;
grant execute on function os.fn_actor() to os_engine, os_executor, os_intake;
comment on function os.fn_actor() is 'door: the principal of the calling session, or nobody';

-- Who is calling (PLAN.md §2 C): the principal of the calling session, or nobody.
-- A resident service is known by the login its session came in with — session_user, which a definer function does
-- not change and a login cannot set.
-- A human is known by a sign-in, and a sign-in reaches the database only as what the platform's own two logins say
-- of a token they verified (measured, stage-1/piece-16/MEASURED.md §C, §D): the data API's login (authenticator) and
-- the broadcast service's (supabase_admin on the bench) switch the session's role to authenticated and set
-- request.jwt.claims for the one transaction. Every login can set that setting for itself; no other login can make
-- its session one of those two. So the two kinds never meet: on a session of one of the two platform logins only a
-- human is looked for, and on every other session only a service — a row that named a platform login as a service
-- would answer nobody. A claim is read only when the session's role is authenticated, the setting is JSON, the
-- claim's own role is authenticated and its sub is a uuid — and only request.jwt.claims is read, never the older
-- request.jwt.claim.sub. Each test stands in a WHEN and what it guards in its THEN: nothing a session said is parsed
-- before it is known to be parseable, so a claim in no form is nobody, not an error.
-- What this believes, said plainly: whoever holds one of those two logins' passwords, or the platform's signing
-- secret, speaks for any sign-in, for as long as the platform lets a token live. Their custody is the install's
-- (PLAN.md §12).
-- No code path sets a claim to become someone: this door reads, and nothing of os writes those settings.
-- It runs with the owner's rights, names every relation and every type with its schema, and searches the temporary
-- schema last: a name left bare would be looked for in the caller's temporary schema first.
create or replace function os.fn_actor() returns pg_catalog.uuid
  language sql stable security definer set search_path = pg_catalog, pg_temp
as $door$
  select case
    when session_user in ('authenticator', 'supabase_admin') then (
      select p.id
        from os.principals p
       where p.kind = 'human'
         and p.sign_in = (
           select case
                    when pg_catalog.jsonb_typeof(said.claims) = 'object'
                     and said.claims ->> 'role' = 'authenticated'
                     and pg_catalog.pg_input_is_valid(said.claims ->> 'sub', 'uuid')
                    then (said.claims ->> 'sub')::pg_catalog.uuid
                  end
             from (select case
                            when current_setting('role', true) = 'authenticated'
                             and pg_catalog.pg_input_is_valid(nullif(current_setting('request.jwt.claims', true), ''), 'jsonb')
                            then nullif(current_setting('request.jwt.claims', true), '')::pg_catalog.jsonb
                          end as claims) said))
    else (select p.id from os.principals p where p.login = session_user)
  end
$door$;
revoke all on function os.fn_actor() from public;
grant execute on function os.fn_actor() to os_engine, os_executor, os_intake;
comment on function os.fn_actor() is 'door: the principal of the calling session, or nobody';

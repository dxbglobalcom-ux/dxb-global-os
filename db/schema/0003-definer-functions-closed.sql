-- No SECURITY DEFINER routine outside the new side is open to PUBLIC. Such a routine runs with its owner's rights
-- for whoever may call it, and PUBLIC is every role there will ever be — the foundation's logins among them: a login
-- can bind one, as a trigger, to a temporary table of its own, and so run it as its owner.
-- What stands open when this file runs is closed: EXECUTE is handed by name to every role that holds it at this
-- moment — measured for each routine, never taken to be every role — and then taken from PUBLIC: no role outside
-- the new side loses a call it had, none gains one. A predefined role (pg_…) and a role of this chain (os_…) are
-- handed nothing. What the installer makes afterwards is born closed to PUBLIC: its default privileges, in every
-- schema of this database, give PUBLIC no EXECUTE on a routine — function or procedure, definer or not; a routine
-- that is to be called is granted by name. A default the platform keeps for one schema still adds its own roles
-- there. The installer is the login the chain runs as: said under any other role the statement is refused, and
-- the file with it.
-- The new side is what the snapshot covers: os, the ledger's schema and every schema os_owner owns. Read from the
-- catalogue, so the same file holds wherever the chain is applied; where nothing is open it closes nothing. It runs
-- as the installer; what it could not close fails the file by name, so that it never passes having closed less
-- than it says. A function and a procedure may share a name and their input arguments: each is spelled as its own kind.
do $closing$
declare
  open_now constant text := $open$
    select p.oid, pg_catalog.pg_has_role(p.proowner, 'usage') as ours,
           case when p.prokind = 'p' then 'procedure' else 'function' end as kind,
           pg_catalog.format('%I.%I(%s)', n.nspname, p.proname, pg_catalog.pg_get_function_identity_arguments(p.oid)) as spelled
      from pg_catalog.pg_proc p
      join pg_catalog.pg_namespace n on n.oid = p.pronamespace
     where p.prosecdef
       and not pg_catalog.starts_with(n.nspname::pg_catalog.text, 'pg_')
       and n.nspname not in ('information_schema', 'os', 'os_chain')
       and n.nspowner is distinct from pg_catalog.to_regrole('os_owner')
       and exists (select from pg_catalog.aclexplode(coalesce(p.proacl, pg_catalog.acldefault('f', p.proowner))) item
                    where item.grantee = 0 and item.privilege_type = 'EXECUTE')
     order by 4
  $open$;
  routine record;
  holder record;
  left_open text;
begin
  for routine in execute open_now loop
    continue when not routine.ours;
    for holder in
      select r.rolname
        from pg_catalog.pg_roles r
       where not pg_catalog.starts_with(r.rolname::pg_catalog.text, 'pg_')
         and not pg_catalog.starts_with(r.rolname::pg_catalog.text, 'os_')
         and pg_catalog.has_function_privilege(r.oid, routine.oid, 'execute')
       order by 1
    loop
      execute pg_catalog.format('grant execute on %s %s to %I', routine.kind, routine.spelled, holder.rolname);
    end loop;
    execute pg_catalog.format('revoke execute on %s %s from public', routine.kind, routine.spelled);
  end loop;
  execute 'select pg_catalog.string_agg(still.spelled, '', '' order by still.spelled) from (' || open_now || ') still' into left_open;
  if left_open is not null then
    raise exception 'PUBLIC may still execute a SECURITY DEFINER routine outside the new side: %', left_open;
  end if;
  execute pg_catalog.format('alter default privileges for role %I revoke execute on functions from public', session_user);
end $closing$;

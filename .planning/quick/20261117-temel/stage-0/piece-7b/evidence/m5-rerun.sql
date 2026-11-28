-- @ who
select current_user, session_user;
-- @ second run of the candidate's DO block
do $closing$
declare
  f record;
  holder record;
begin
  for f in
    select p.oid,
           pg_catalog.format('%I.%I(%s)', n.nspname, p.proname, pg_catalog.pg_get_function_identity_arguments(p.oid)) as spelled
      from pg_catalog.pg_proc p
      join pg_catalog.pg_namespace n on n.oid = p.pronamespace
     where p.prosecdef
       and n.nspname not in ('pg_catalog', 'information_schema', 'os', 'os_chain')
       and n.nspowner is distinct from pg_catalog.to_regrole('os_owner')
       and pg_catalog.pg_has_role(p.proowner, 'usage')
       and exists (select from pg_catalog.aclexplode(coalesce(p.proacl, pg_catalog.acldefault('f', p.proowner))) a
                    where a.grantee = 0 and a.privilege_type = 'EXECUTE')
     order by 2
  loop
    for holder in
      select r.rolname
        from pg_catalog.pg_roles r
       where not pg_catalog.starts_with(r.rolname::pg_catalog.text, 'pg_')
         and not pg_catalog.starts_with(r.rolname::pg_catalog.text, 'os_')
         and pg_catalog.has_function_privilege(r.oid, f.oid, 'execute')
       order by 1
    loop
      execute pg_catalog.format('grant execute on routine %s to %I', f.spelled, holder.rolname);
    end loop;
    execute pg_catalog.format('revoke execute on routine %s from public', f.spelled);
  end loop;
end $closing$;

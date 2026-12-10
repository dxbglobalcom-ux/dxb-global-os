-- Piece 7b, for stage 5 (SPEC §9.4 item 1): the selection of db/schema/0003-old-definer-functions-closed.sql as a
-- SELECT — every SECURITY DEFINER routine outside the new side that PUBLIC may execute, with who owns it, who gave
-- PUBLIC its item, and whether the role that asks may act as its owner. Run as the role that will apply the chain,
-- before the chain's first file. No row: the file will change nothing. A row with ours = f: the file would fail.
select pg_catalog.format('%I.%I(%s)', n.nspname, p.proname, pg_catalog.pg_get_function_identity_arguments(p.oid)) as routine,
       p.prokind, pg_catalog.pg_get_userbyid(p.proowner) as owner, p.proacl is not null as stored,
       pg_catalog.pg_has_role(p.proowner, 'usage') as ours,
       (select pg_catalog.string_agg(pg_catalog.pg_get_userbyid(item.grantor), ',')
          from pg_catalog.aclexplode(coalesce(p.proacl, pg_catalog.acldefault('f', p.proowner))) item
         where item.grantee = 0 and item.privilege_type = 'EXECUTE') as public_by
  from pg_catalog.pg_proc p
  join pg_catalog.pg_namespace n on n.oid = p.pronamespace
 where p.prosecdef
   and not pg_catalog.starts_with(n.nspname::pg_catalog.text, 'pg_')
   and n.nspname not in ('information_schema', 'os', 'os_chain')
   and n.nspowner is distinct from pg_catalog.to_regrole('os_owner')
   and exists (select from pg_catalog.aclexplode(coalesce(p.proacl, pg_catalog.acldefault('f', p.proowner))) item
                where item.grantee = 0 and item.privilege_type = 'EXECUTE')
 order by 1;

with recursive
doors as (
  select p.oid, p.oid::pg_catalog.regprocedure::pg_catalog.text as door, p.prosecdef as definer,
         (select pg_catalog.array_agg(setting) from pg_catalog.unnest(p.proconfig) setting where setting like 'search\_path=%') as paths,
         coalesce(p.proacl, pg_catalog.acldefault('f', p.proowner)) as acl,
         exists (select from pg_catalog.pg_roles r
                  where r.rolcanlogin and not r.rolsuper and pg_catalog.has_function_privilege(r.oid, p.oid, 'EXECUTE')) as a_login_calls,
         p.proargtypes::pg_catalog.oid[] as arguments
    from pg_catalog.pg_proc p
   where p.pronamespace = pg_catalog.to_regnamespace('os')
),
walked as (
  select d.oid, a.at, a.type as given, a.type as type
    from doors d cross join lateral pg_catalog.unnest(d.arguments) with ordinality a(type, at)
   where d.a_login_calls
  union all
  select w.oid, w.at, w.given, case when t.typtype = 'd' then t.typbasetype else t.typelem end
    from walked w join pg_catalog.pg_type t on t.oid = w.type
   where t.typtype = 'd' or (t.typcategory = 'A' and t.typelem <> 0)
),
offences as (
  select d.door, 'it is not SECURITY DEFINER' as offence from doors d where not d.definer
  union all
  select d.door, case when d.paths is null then 'no setting fixes its search_path'
                      else 'its setting ' || pg_catalog.array_to_string(d.paths, ' ') || ' is not search_path=pg_catalog, pg_temp' end
    from doors d where d.paths is distinct from array['search_path=pg_catalog, pg_temp']
  union all
  select d.door, 'PUBLIC may execute it' from doors d where exists (select from pg_catalog.aclexplode(d.acl) i where i.grantee = 0)
  union all
  select d.door, case when i.grantee = 0 then 'PUBLIC' else pg_catalog.pg_get_userbyid(i.grantee)::pg_catalog.text end
                 || ' holds a grant option, given by ' || pg_catalog.pg_get_userbyid(i.grantor)::pg_catalog.text
    from doors d cross join lateral pg_catalog.aclexplode(d.acl) i where i.is_grantable
  union all
  select d.door, 'a login may call it, and argument ' || w.at::pg_catalog.text || ' is ' || pg_catalog.format_type(w.given, null)
                 || case when w.type = w.given then '' else ' (over ' || pg_catalog.format_type(w.type, null) || ')' end
    from walked w join doors d on d.oid = w.oid join pg_catalog.pg_type t on t.oid = w.type
   where t.typtype = 'p'
      or (t.typnamespace = pg_catalog.to_regnamespace('pg_catalog') and t.typname::pg_catalog.text like 'reg%')
      or t.oid = pg_catalog.to_regtype('pg_catalog.refcursor')
)
select d.door || ': ' || coalesce(o.offence, 'in the house form') as verdict
  from doors d left join offences o on o.door = d.door
 where d.door like '%desk%'
 order by d.door collate "C", o.offence collate "C";
select p.oid::regprocedure, p.proacl from pg_proc p where p.pronamespace='os'::regnamespace and p.proname like '%desk%' order by 1;

-- @ roles: name login super createrole createdb bypassrls repl inherit connlimit validuntil hasconfig
select rolname, rolcanlogin, rolsuper, rolcreaterole, rolcreatedb, rolbypassrls, rolreplication, rolinherit, rolconnlimit, rolvaliduntil is not null, (select count(*) from pg_db_role_setting s where s.setrole=r.oid) from pg_roles r order by rolname;
-- @ auth_members: member | role | admin | inherit | set | grantor
select m.rolname, r.rolname, admin_option, inherit_option, set_option, g.rolname from pg_auth_members a join pg_roles m on m.oid=a.member join pg_roles r on r.oid=a.roleid join pg_roles g on g.oid=a.grantor order by 2,1;
-- @ predefined: role | direct and indirect members (MEMBER)
select p.rolname, string_agg(m.rolname, ',' order by m.rolname) filter (where m.rolname is not null)
from pg_roles p left join pg_roles m on m.oid<>p.oid and pg_has_role(m.oid, p.oid, 'MEMBER')
where p.rolname in ('pg_read_all_data','pg_write_all_data','pg_monitor','pg_read_all_stats','pg_stat_scan_tables','pg_read_all_settings','pg_signal_backend','pg_read_server_files','pg_write_server_files','pg_execute_server_program','pg_create_subscription','pg_checkpoint','pg_maintain','pg_use_reserved_connections','pg_database_owner') group by 1 order by 1;
-- @ predefined: role | members with privileges (USAGE = inherit chain)
select p.rolname, string_agg(m.rolname, ',' order by m.rolname) filter (where m.rolname is not null)
from pg_roles p left join pg_roles m on m.oid<>p.oid and pg_has_role(m.oid, p.oid, 'USAGE')
where p.rolname like 'pg\_%' group by 1 order by 1;
-- @ db_role_setting: role | db | settings (masked)
select coalesce(r.rolname,'(all)'), coalesce(d.datname,'(all)'), array(select regexp_replace(x,'=.*','=<…>') from unnest(setconfig) x) from pg_db_role_setting s left join pg_roles r on r.oid=s.setrole left join pg_database d on d.oid=s.setdatabase;
-- @ sessions
select usename, application_name, backend_type, count(*) from pg_stat_activity group by 1,2,3 order by 1;

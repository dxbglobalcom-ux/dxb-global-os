-- @ pg_db_role_setting rows for os_*
select r.rolname, coalesce(d.datname,'(all)'), s.setconfig from pg_db_role_setting s join pg_roles r on r.oid=s.setrole left join pg_database d on d.oid=s.setdatabase where r.rolname like 'os\_%' order by 1,2;
-- @ installer resets
alter role os_engine reset all;
-- @ installer resets in database
alter role os_engine in database postgres reset all;
-- @ after
select r.rolname, s.setconfig from pg_db_role_setting s join pg_roles r on r.oid=s.setrole where r.rolname like 'os\_%';

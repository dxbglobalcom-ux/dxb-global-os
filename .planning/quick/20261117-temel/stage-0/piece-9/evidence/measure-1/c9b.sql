select pubname, pg_get_userbyid(pubowner) from pg_publication order by 1;
select pubname, count(*) from pg_publication_tables where schemaname='realtime' group by 1;
select slot_name, plugin, slot_type, active from pg_replication_slots;
select usename, application_name, backend_type, state from pg_stat_activity where usename is not null and datname='postgres' order by 1,2;

select now()::text as at;
select pubname, puballtables, pubinsert from pg_publication order by 1;
select p.pubname, pr.prrelid::regclass from pg_publication_rel pr join pg_publication p on p.oid=pr.prpubid order by 1,2;
select slot_name, plugin, slot_type, active, temporary from pg_replication_slots order by 1;
select c.relname from pg_inherits i join pg_class c on c.oid=i.inhrelid where i.inhparent='realtime.messages'::regclass order by 1;
select count(*) as messages_rows from realtime.messages;
select application_name, usename, state from pg_stat_activity where datname='postgres' and usename like 'supabase_realtime%' or application_name ilike '%realtime%' order by 1;

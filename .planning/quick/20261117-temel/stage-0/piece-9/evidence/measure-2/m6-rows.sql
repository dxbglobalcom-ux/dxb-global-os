select payload->>'mark' mark, inserted_at::text, tableoid::regclass from realtime.messages where payload->>'mark' like 'client1-0-%' or payload->>'mark' like 'client1-250-%' order by inserted_at;
select slot_name, confirmed_flush_lsn is not null has_flush, restart_lsn is not null has_restart from pg_replication_slots;

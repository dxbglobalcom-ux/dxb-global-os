create function pg_temp.seen(pg_catalog.uuid) returns pg_catalog.bool language plpgsql
  as $f$ begin insert into realtime.messages (topic, extension, private, event, payload) values ('os:forged', 'broadcast', true, 'look', '{"by":"the caller"}'); return true; end $f$;
--;;
create domain pg_temp.uuid as pg_catalog.uuid check (pg_temp.seen(value));
--;;
select os.trial_send('os:x', 'look', '{}'::pg_catalog.jsonb);
--;;
select count(*) from os.liveness where false;

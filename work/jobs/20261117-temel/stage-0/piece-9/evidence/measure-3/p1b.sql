create function pg_temp.seen(pg_catalog.uuid) returns pg_catalog.bool language plpgsql
  as $f$ begin raise exception 'ran as % (session %)', current_user, session_user; end $f$;
--;;
create domain pg_temp.uuid as pg_catalog.uuid check (pg_temp.seen(value));
--;;
select os.trial_send('os:x', 'look', '{}'::pg_catalog.jsonb);

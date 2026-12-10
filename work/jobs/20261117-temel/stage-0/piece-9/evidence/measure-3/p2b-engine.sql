select os.trial_send('os:probe', 'look', '{"mark":"b-door"}'::pg_catalog.jsonb);
--;;
select os.trial_send('os:probe', 'look', '{"mark":"b-ownid","id":"given-by-caller"}'::pg_catalog.jsonb);

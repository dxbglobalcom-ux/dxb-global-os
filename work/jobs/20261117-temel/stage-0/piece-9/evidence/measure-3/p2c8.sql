create function pg_temp.seen(pg_catalog.jsonb) returns pg_catalog.bool language plpgsql as $f$ begin raise exception 'seen jsonb: ran as % (session %)', current_user, session_user; end $f$;
--;;
create domain pg_temp.jsonb as pg_catalog.jsonb check (pg_temp.seen(value));
--;;
select os.trial_send_sp_var('os:probe', 'look', pg_catalog.jsonb_build_object('mark','c8-sp-var-door'));

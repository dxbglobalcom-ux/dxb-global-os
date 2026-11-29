-- What the engine's login may do in the clock's schema: the least the library runs with, measured (piece 10).
-- It makes, alters and drops nothing; it places no schedule — a routine's schedule is written by a file of the chain.
set local role os_owner;
grant usage on schema os_clock to os_engine;
grant select on table os_clock.version to os_engine;
-- Of version it writes the two marks of its own loops — never the version itself, which is the chain's record.
grant update (cron_on, flow_on) on table os_clock.version to os_engine;
grant select, insert, update on table os_clock.queue to os_engine;
grant execute on function os_clock.create_queue(text, jsonb) to os_engine;
grant select on table os_clock.schedule to os_engine;
grant select, insert, update, delete on table os_clock.job_common to os_engine;
grant select, insert, update on table os_clock.job to os_engine;
grant select, delete on table os_clock.job_dependency to os_engine;

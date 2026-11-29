\set VERBOSITY verbose
set role anon;
\echo == anon
select os.broadcast('os:x', 'look', '{"mark":"c5-fn-anon"}'::jsonb);
insert into os.realtime_messages (topic, extension, private, event, payload) values ('os:x','broadcast',true,'look','{"mark":"c5-ins-anon"}');
select * from os.realtime_messages limit 1;
reset role;
set role authenticated;
\echo == authenticated
select os.broadcast('os:x', 'look', '{"mark":"c5-fn-auth"}'::jsonb);
insert into os.realtime_messages (topic, extension, private, event, payload) values ('os:x','broadcast',true,'look','{"mark":"c5-ins-auth"}');
select * from os.realtime_messages limit 1;
reset role;
set role service_role;
\echo == service_role
select os.broadcast('os:x', 'look', '{"mark":"c5-fn-svc"}'::jsonb);
insert into os.realtime_messages (topic, extension, private, event, payload) values ('os:x','broadcast',true,'look','{"mark":"c5-ins-svc"}');
select * from os.realtime_messages limit 1;
reset role;
\echo == rows c4/c5
select count(*) from realtime.messages where payload->>'mark' like 'c4-%' or payload->>'mark' like 'c5-%';

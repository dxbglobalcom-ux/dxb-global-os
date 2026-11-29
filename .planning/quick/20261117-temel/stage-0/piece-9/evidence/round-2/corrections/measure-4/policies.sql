\set VERBOSITY terse
set role os_owner;
select os.broadcast('os:m4', 'look', '{"mark":"through the function"}');
select os.broadcast('os:m4', 'look', '{"mark":"a caller id", "id":"00000000-0000-0000-0000-000000000001"}');
\echo -- through the view, the row whole and right: accepted
insert into os.realtime_messages (id, payload, event, topic, private, extension) values ('00000000-0000-0000-0000-0000000000a1', '{"mark":"view","id":"00000000-0000-0000-0000-0000000000a1"}', 'look', 'os:m4', true, 'broadcast');
\echo -- the payload id is not the row id
insert into os.realtime_messages (id, payload, event, topic, private, extension) values ('00000000-0000-0000-0000-0000000000a2', '{"mark":"view","id":"00000000-0000-0000-0000-0000000000a1"}', 'look', 'os:m4', true, 'broadcast');
\echo -- the payload carries no id
insert into os.realtime_messages (id, payload, event, topic, private, extension) values ('00000000-0000-0000-0000-0000000000a3', '{"mark":"view"}', 'look', 'os:m4', true, 'broadcast');
\echo -- the row id left to the table's default
insert into os.realtime_messages (payload, event, topic, private, extension) values ('{"mark":"view","id":"00000000-0000-0000-0000-0000000000a4"}', 'look', 'os:m4', true, 'broadcast');
\echo -- event empty, event null
insert into os.realtime_messages (id, payload, event, topic, private, extension) values ('00000000-0000-0000-0000-0000000000a5', '{"id":"00000000-0000-0000-0000-0000000000a5"}', '', 'os:m4', true, 'broadcast');
insert into os.realtime_messages (id, payload, event, topic, private, extension) values ('00000000-0000-0000-0000-0000000000a6', '{"id":"00000000-0000-0000-0000-0000000000a6"}', null, 'os:m4', true, 'broadcast');
\echo -- payload a scalar, an array, json null, sql null
insert into os.realtime_messages (id, payload, event, topic, private, extension) values ('00000000-0000-0000-0000-0000000000a7', '"x"', 'look', 'os:m4', true, 'broadcast');
insert into os.realtime_messages (id, payload, event, topic, private, extension) values ('00000000-0000-0000-0000-0000000000a8', '[{"id":"00000000-0000-0000-0000-0000000000a8"}]', 'look', 'os:m4', true, 'broadcast');
insert into os.realtime_messages (id, payload, event, topic, private, extension) values ('00000000-0000-0000-0000-0000000000a9', 'null', 'look', 'os:m4', true, 'broadcast');
insert into os.realtime_messages (id, payload, event, topic, private, extension) values ('00000000-0000-0000-0000-0000000000aa', null, 'look', 'os:m4', true, 'broadcast');
\echo -- returning a constant; on conflict do nothing; on conflict with a target
insert into os.realtime_messages (id, payload, event, topic, private, extension) values ('00000000-0000-0000-0000-0000000000b1', '{"id":"00000000-0000-0000-0000-0000000000b1"}', 'look', 'os:m4', true, 'broadcast') returning 1;
insert into os.realtime_messages (id, payload, event, topic, private, extension) values ('00000000-0000-0000-0000-0000000000b2', '{"id":"00000000-0000-0000-0000-0000000000b2"}', 'look', 'os:m4', true, 'broadcast') on conflict do nothing;
insert into os.realtime_messages (id, payload, event, topic, private, extension) values ('00000000-0000-0000-0000-0000000000b3', '{"id":"00000000-0000-0000-0000-0000000000b3"}', 'look', 'os:m4', true, 'broadcast') on conflict (id) do nothing;
\echo -- the caller's row_security off
set row_security = off;
select os.broadcast('os:m4', 'look', '{"mark":"row_security off"}');
reset row_security;
\echo -- a session in another time zone
set timezone = 'Pacific/Kiritimati';
select os.broadcast('os:m4', 'look', '{"mark":"utc+14"}');
set timezone = 'Etc/GMT+12';
select os.broadcast('os:m4', 'look', '{"mark":"utc-12"}');
reset timezone;
\echo -- a very long topic
select os.broadcast('os:' || repeat('x', 5000), 'look', '{}');
select os.broadcast('os:' || (select string_agg(md5(g::text), '') from generate_series(1, 200) g), 'look', '{}');
reset role;
\echo -- what landed (read by the installer)
select topic = 'os:m4' as m4, length(topic) as topic_length, event, private, extension, payload - 'id' as payload, (payload ->> 'id') = id::text as id_is_the_rows, inserted_at::date - (now() at time zone 'utc')::date as day_from_utc_today from realtime.messages where topic like 'os:%' order by inserted_at, payload::text;

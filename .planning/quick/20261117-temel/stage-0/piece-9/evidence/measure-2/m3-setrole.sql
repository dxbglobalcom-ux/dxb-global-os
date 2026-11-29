\set VERBOSITY verbose
\echo == binary_payload of the two M2 rows
select payload->>'mark' mark, binary_payload is null as binary_payload_null from realtime.messages where payload->>'mark' in ('m2-bridge','m2-platform');
\echo == as os_owner (set role by the installer): the bridge with bad arguments, then good
set role os_owner;
select current_user;
select os_broadcast.send('dxb:probe','look','{"mark":"m3o-dxb"}'::jsonb);
select os_broadcast.send('os:','look','{"mark":"m3o-bare"}'::jsonb);
select os_broadcast.send(null,'look','{"mark":"m3o-null"}'::jsonb);
select os_broadcast.send('os:probe','','{"mark":"m3o-ev"}'::jsonb);
select os_broadcast.send('os:probe','look','[1]'::jsonb);
select os_broadcast.send('os:probe','look','1'::jsonb);
select os_broadcast.send('os:probe','look','{"mark":"m3o-good"}'::jsonb);
\echo == as os_owner: insert into realtime.messages directly
insert into realtime.messages (topic, extension, private, event, payload) values ('os:probe','broadcast',true,'look','{"mark":"m3o-insert"}');
\echo == as os_owner: realtime.send directly
select realtime.send('{"mark":"m3o-rtsend"}'::jsonb,'look','os:probe',true);
reset role;
\echo == as os_broadcaster (set role by the installer)
set role os_broadcaster;
select current_user, session_user;
\echo -- direct insert, dxb: topic
insert into realtime.messages (topic, extension, private, event, payload) values ('dxb:probe','broadcast',true,'look','{"mark":"m3b-dxb"}');
\echo -- direct insert, os: topic, private = false
insert into realtime.messages (topic, extension, private, event, payload) values ('os:probe','broadcast',false,'look','{"mark":"m3b-public"}');
\echo -- direct insert, os: topic, private NULL (column default is false; explicit null)
insert into realtime.messages (topic, extension, private, event, payload) values ('os:probe','broadcast',null,'look','{"mark":"m3b-privnull"}');
\echo -- direct insert, os: topic, private omitted (default false)
insert into realtime.messages (topic, extension, event, payload) values ('os:probe','broadcast','look','{"mark":"m3b-privdefault"}');
\echo -- direct insert, os: topic, extension presence
insert into realtime.messages (topic, extension, private, event, payload) values ('os:probe','presence',true,'look','{"mark":"m3b-presence"}');
\echo -- direct insert, the one shape the policy allows (control): os: topic, broadcast, private
insert into realtime.messages (topic, extension, private, event, payload) values ('os:probe','broadcast',true,'look','{"mark":"m3b-allowed"}');
\echo -- direct insert, os: alone (the policy allows what the function refuses?)
insert into realtime.messages (topic, extension, private, event, payload) values ('os:','broadcast',true,'look','{"mark":"m3b-bare"}');
\echo -- select / update / delete
select count(*) as rows_seen from realtime.messages;
update realtime.messages set event = 'x' where true;
delete from realtime.messages where true;
\echo -- update of its own os: row only
update realtime.messages set event = 'x' where payload->>'mark' = 'm3b-allowed';
\echo -- create in its schema
create table os_broadcast.x();
create function os_broadcast.y() returns int language sql as 'select 1';
\echo -- realtime.send as os_broadcaster
select realtime.send('{"mark":"m3b-rtsend"}'::jsonb,'look','os:probe',true);
\echo -- become someone else
set role anon;
reset role;
\echo == anon and authenticated (set role by the installer) call the bridge
set role anon;
select current_user;
select os_broadcast.send('os:probe','look','{"mark":"m3-anon"}'::jsonb);
reset role;
set role authenticated;
select current_user;
select os_broadcast.send('os:probe','look','{"mark":"m3-auth"}'::jsonb);
reset role;
\echo == the four logins by set role, for completeness (installer may not be able to)
set role os_engine;
reset role;
\echo == rows that landed with any m3 mark
select payload->>'mark' mark, topic, extension, private from realtime.messages where payload::text like '%m3%' order by 1;

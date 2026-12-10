\set VERBOSITY verbose
set role os_owner;
select current_user;
\echo == insert dxb:x
insert into os.realtime_messages (topic, extension, private, event, payload) values ('dxb:x','broadcast',true,'look','{"mark":"c2-dxb"}');
\echo == insert os: alone
insert into os.realtime_messages (topic, extension, private, event, payload) values ('os:','broadcast',true,'look','{"mark":"c2-bare"}');
\echo == insert private false
insert into os.realtime_messages (topic, extension, private, event, payload) values ('os:x','broadcast',false,'look','{"mark":"c2-pfalse"}');
\echo == insert private NULL
insert into os.realtime_messages (topic, extension, private, event, payload) values ('os:x','broadcast',null,'look','{"mark":"c2-pnull"}');
\echo == insert private left out
insert into os.realtime_messages (topic, extension, event, payload) values ('os:x','broadcast','look','{"mark":"c2-pomit"}');
\echo == insert extension presence
insert into os.realtime_messages (topic, extension, private, event, payload) values ('os:x','presence',true,'look','{"mark":"c2-presence"}');
\echo == insert private broadcast on os:x (expected accepted)
insert into os.realtime_messages (topic, extension, private, event, payload) values ('os:x','broadcast',true,'look','{"mark":"c2-ok"}');
\echo == select on view
select count(*) from os.realtime_messages;
\echo == update on view
update os.realtime_messages set event='changed' where topic='os:x';
\echo == delete on view
delete from os.realtime_messages where topic='os:x';
\echo == truncate on view
truncate os.realtime_messages;
\echo == insert into realtime.messages by name
insert into realtime.messages (topic, extension, private, event, payload) values ('os:x','broadcast',true,'look','{"mark":"c2-direct"}');
\echo == select realtime.send
select realtime.send('{"mark":"c2-send"}'::jsonb, 'look', 'os:x', true);
\echo == insert ... returning through the view (reads back the row)
insert into os.realtime_messages (topic, extension, private, event, payload) values ('os:x','broadcast',true,'look','{"mark":"c2-returning"}') returning id;
reset role;
\echo == rows landed (as postgres)
select payload->>'mark' mark, topic, private, extension, event from realtime.messages where payload->>'mark' like 'c2-%' order by inserted_at;

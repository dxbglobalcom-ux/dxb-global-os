\set VERBOSITY verbose
begin;
create policy wide on realtime.messages for insert to public with check (true);
set local role os_owner;
savepoint a;
\echo == with "wide" added: os_owner inserts dxb:x through the view
insert into os.realtime_messages (topic, extension, private, event, payload) values ('dxb:x','broadcast',true,'look','{"mark":"c3-wide"}');
rollback to savepoint a;
\echo == with "wide" added: os_owner inserts os:x private=false through the view
insert into os.realtime_messages (topic, extension, private, event, payload) values ('os:x','broadcast',false,'look','{"mark":"c3-wide-pfalse"}');
rollback to savepoint a;
reset role;
\echo == drop os_broadcast_send_only in the same transaction
drop policy os_broadcast_send_only on realtime.messages;
set local role os_owner;
savepoint b;
\echo == wide stands, the restrictive gone: os_owner inserts dxb:x through the view
insert into os.realtime_messages (topic, extension, private, event, payload) values ('dxb:x','broadcast',true,'look','{"mark":"c3-norestrict"}');
reset role;
select payload->>'mark' mark, topic from realtime.messages where payload->>'mark' like 'c3-%';
rollback;
\echo == after rollback
select policyname, permissive, roles, cmd from pg_policies where schemaname='realtime' and tablename='messages' order by 1;
select count(*) c3_rows from realtime.messages where payload->>'mark' like 'c3-%';

\set VERBOSITY verbose
\echo == partitions of realtime.messages, with owner, RLS, ACL, bound
select c.oid::regclass part, pg_get_userbyid(c.relowner) owner, c.relrowsecurity rls, c.relacl, pg_get_expr(c.relpartbound, c.oid) bound from pg_inherits i join pg_class c on c.oid=i.inhrelid where i.inhparent='realtime.messages'::regclass order by 1;
select 'realtime.messages_' || to_char(now(),'YYYY_MM_DD') today;
\echo == as os_owner: insert into today's partition
begin; set local role os_owner;
insert into realtime.messages_2026_11_29 (topic, extension, private, event, payload) values ('dxb:x','broadcast',true,'look','{"mark":"c6-owner"}');
rollback;
\echo == as anon
begin; set local role anon;
insert into realtime.messages_2026_11_29 (topic, extension, private, event, payload) values ('dxb:x','broadcast',true,'look','{"mark":"c6-anon"}');
rollback;
\echo == as authenticated
begin; set local role authenticated;
insert into realtime.messages_2026_11_29 (topic, extension, private, event, payload) values ('dxb:x','broadcast',true,'look','{"mark":"c6-auth"}');
rollback;
select count(*) c6_rows from realtime.messages where payload->>'mark' like 'c6-%';

\set VERBOSITY verbose
select current_user, (select rolsuper from pg_roles where rolname=current_user) super;
\echo == 2f-1 drop table realtime.messages (rolled back)
begin;
drop table realtime.messages;
rollback;
\echo == 2f-2 drop table realtime.messages cascade (rolled back)
begin;
drop table realtime.messages cascade;
select count(*) view_stands_inside from pg_class where oid = to_regclass('os.realtime_messages');
select count(*) policies_inside from pg_policy where polname like 'os_broadcast%';
rollback;
\echo == after rollback: the view stands
select c.oid::regclass, pg_get_userbyid(c.relowner), c.relkind from pg_class c where c.oid = to_regclass('os.realtime_messages');
select count(*) policies_after from pg_policy where polname like 'os_broadcast%';
\echo == 2f-3 a new daily partition, far date, as the table owner, CREATE ... PARTITION OF (rolled back)
begin;
set local role supabase_realtime_admin;
create table if not exists realtime.messages_2031_03_14 partition of realtime.messages for values from ('2031-03-14 00:00:00') to ('2031-03-15 00:00:00');
select c.oid::regclass, pg_get_userbyid(c.relowner), pg_get_expr(c.relpartbound,c.oid) from pg_class c where c.relname='messages_2031_03_14';
rollback;
\echo == 2f-4 the same by CREATE TABLE (LIKE) then ATTACH PARTITION, as the owner (rolled back)
begin;
set local role supabase_realtime_admin;
create table realtime.messages_2031_03_15 (like realtime.messages including defaults including constraints);
alter table realtime.messages attach partition realtime.messages_2031_03_15 for values from ('2031-03-15 00:00:00') to ('2031-03-16 00:00:00');
select i.inhrelid::regclass, i.inhparent::regclass from pg_inherits i where i.inhrelid = 'realtime.messages_2031_03_15'::regclass;
\echo == an insert through the view lands in the far partition (os_owner, inserted_at given)
reset role;
set local role os_owner;
insert into os.realtime_messages (topic, extension, private, event, payload) values ('os:x','broadcast',true,'look','{"mark":"f-far"}');
reset role;
rollback;
\echo == 2f-5 detach of an existing partition with the view standing (rolled back)
begin;
set local role supabase_realtime_admin;
alter table realtime.messages detach partition realtime.messages_2026_11_28;
drop table realtime.messages_2026_11_28;
rollback;
select count(*) partitions_after from pg_inherits where inhparent='realtime.messages'::regclass;

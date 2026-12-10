-- The broadcast: a live surface is told "look" and reads the state again. The platform's realtime service sends
-- each row written into realtime.messages to the clients subscribed to the row's topic. The foundation's topics
-- begin with os: and are private — a signed-in client may read them, an anonymous one may not — beside the old
-- system's dxb: topics, whose policy this file does not touch.
-- Nobody the installer can reach may grant USAGE on the schema realtime (measured), so the owner of os cannot say
-- the table's name. It does not need to: the table's owner grants it INSERT, and the view os.realtime_messages —
-- made here by the installer, which may say the name, and handed to the owner — carries the table under a name of
-- os. On the table the owner holds INSERT and nothing else: it reads, changes and removes no message. What it may write
-- is said by two policies that name it — one lets a private broadcast on an os: topic in: an event named, a payload
-- that is an object and carries the row's id —, one lets nothing else in, whatever policy is added beside them
-- later. A door that wrote through the view without os.broadcast is held to the same row. The platform's own roles
-- that pass row security (the installer among them, which the old system logs in as) write and read there as they
-- always could.
-- The view rests on the table: a platform upgrade that drops realtime.messages is refused until the view is.
create policy os_broadcast_read on realtime.messages for select to authenticated
  using (realtime.topic() like 'os:_%' and extension = 'broadcast');
create policy os_broadcast_send on realtime.messages for insert to os_owner
  with check (topic like 'os:_%' and extension = 'broadcast' and private
              and event <> '' and jsonb_typeof(payload) = 'object' and payload ->> 'id' = id::text);
create policy os_broadcast_send_only on realtime.messages as restrictive for insert to os_owner
  with check (topic like 'os:_%' and extension = 'broadcast' and private
              and event <> '' and jsonb_typeof(payload) = 'object' and payload ->> 'id' = id::text);
grant insert on table realtime.messages to os_owner;
set local role os_owner;
do $installer$ begin execute format('grant usage, create on schema os to %I', session_user); end $installer$;
reset role;
create view os.realtime_messages as
  select id, payload, event, topic, private, extension from realtime.messages;
alter view os.realtime_messages owner to os_owner;
set local role os_owner;
do $installer$ begin execute format('revoke usage, create on schema os from %I', session_user); end $installer$;
comment on view os.realtime_messages is 'the platform''s realtime.messages under a name of os: the owner inserts through it and reads nothing';

-- The broadcast: a live surface is told "look" and reads the state again. The platform's realtime service sends
-- each row written into realtime.messages to the clients subscribed to the row's topic. The foundation's topics
-- begin with os: and are private — a signed-in client may read them, an anonymous one may not — beside the old
-- system's dxb: topics, whose policy this file does not touch.
-- Nobody the installer can reach may grant USAGE on the schema realtime (measured): only the platform's own roles
-- hold it, and the owner of os is none of them. So one function alone writes there: the bridge
-- os_broadcast.send(), owned by os_broadcaster — a role that never logs in, that nobody but the installer may
-- become, and that is a member of anon for that USAGE. What it may write is said twice: by the bridge's own text,
-- and by the one policy that lets its owner insert — a private broadcast on an os: topic and nothing else.
-- The bridge writes the row itself and fails when the row is refused: the platform's realtime.send() turns every
-- failure into a warning and returns. A row written is not a message delivered; a surface reads the state again.
-- Only the owner of os may call the bridge: a door of os calls it for the state that door has just changed.
set local createrole_self_grant to '';
create role os_broadcaster nologin nosuperuser nocreatedb nocreaterole noinherit noreplication nobypassrls;
grant anon to os_broadcaster with inherit true, set false;
do $installer$ begin execute format('grant os_broadcaster to %I with set true, inherit false', session_user); end $installer$;
create policy os_broadcast_read on realtime.messages for select to authenticated
  using (realtime.topic() like 'os:_%' and extension = 'broadcast');
create policy os_broadcast_send on realtime.messages for insert to os_broadcaster
  with check (topic like 'os:_%' and extension = 'broadcast' and private);
-- The bridge's schema is the owner's, so that everything in it is read with os. Its one function is made by the
-- role that owns it, which holds the schema only while this file runs.
create schema os_broadcast authorization os_owner;
set local role os_owner;
comment on schema os_broadcast is 'the bridge to the platform''s broadcast: one function, called by the doors of os';
grant usage, create on schema os_broadcast to os_broadcaster;
set local role os_broadcaster;
create function os_broadcast.send(topic text, event text, payload jsonb) returns void
  language plpgsql security definer set search_path = ''
as $bridge$
declare
  made_id uuid := pg_catalog.gen_random_uuid();
begin
  if topic is null or pg_catalog.left(topic, 3) <> 'os:' or pg_catalog.length(topic) < 4 then
    raise exception 'os_broadcast.send: the topic % is not a topic of os', pg_catalog.quote_nullable(topic)
      using errcode = 'invalid_parameter_value';
  end if;
  if event is null or event = '' then
    raise exception 'os_broadcast.send: a message names its event' using errcode = 'invalid_parameter_value';
  end if;
  if payload is null or pg_catalog.jsonb_typeof(payload) <> 'object' then
    raise exception 'os_broadcast.send: the payload is an object' using errcode = 'invalid_parameter_value';
  end if;
  insert into realtime.messages (id, payload, event, topic, private, extension)
  values (made_id,
          case when payload ? 'id' then payload else pg_catalog.jsonb_set(payload, '{id}', pg_catalog.to_jsonb(made_id)) end,
          event, topic, true, 'broadcast');
end
$bridge$;
revoke all on function os_broadcast.send(text, text, jsonb) from public;
grant execute on function os_broadcast.send(text, text, jsonb) to os_owner;
comment on function os_broadcast.send(text, text, jsonb) is 'bridge: writes one private broadcast on an os: topic';
set local role os_owner;
revoke usage, create on schema os_broadcast from os_broadcaster;

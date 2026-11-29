-- A door of os tells the surfaces to look: one private broadcast on an os: topic, written into the platform's
-- realtime.messages through the view os.realtime_messages. Only the owner's own doors call it — it is granted to
-- no one — for the state the calling door has just changed, in that door's transaction: a "look" for work that was
-- rolled back is never sent.
-- It writes the row itself and fails when the row is refused: the platform's realtime.send() turns every failure
-- into a warning and returns. The message's id is the row's, always: a caller cannot give two messages one id.
-- A row written is not a message delivered; a surface reads the state again on a clock of its own.
-- Every relation and every type is named with its schema, and the temporary schema is searched last: a name left
-- bare would be looked for in the caller's temporary schema first.
create or replace function os.broadcast(topic pg_catalog.text, event pg_catalog.text, payload pg_catalog.jsonb) returns pg_catalog.void
  language plpgsql security definer set search_path = pg_catalog, pg_temp
as $door$
declare
  made_id pg_catalog.uuid := pg_catalog.gen_random_uuid();
begin
  if topic is null or pg_catalog.left(topic, 3) <> 'os:' or pg_catalog.length(topic) < 4 then
    raise exception 'os.broadcast: the topic % is not a topic of os', pg_catalog.quote_nullable(topic)
      using errcode = 'invalid_parameter_value';
  end if;
  if event is null or event = '' then
    raise exception 'os.broadcast: a message names its event' using errcode = 'invalid_parameter_value';
  end if;
  if payload is null or pg_catalog.jsonb_typeof(payload) <> 'object' then
    raise exception 'os.broadcast: the payload is an object' using errcode = 'invalid_parameter_value';
  end if;
  insert into os.realtime_messages (id, payload, event, topic, private, extension)
  values (made_id, payload || pg_catalog.jsonb_build_object('id', made_id), event, topic, true, 'broadcast');
end
$door$;
revoke all on function os.broadcast(pg_catalog.text, pg_catalog.text, pg_catalog.jsonb) from public;
comment on function os.broadcast(pg_catalog.text, pg_catalog.text, pg_catalog.jsonb) is 'door of doors: one private broadcast on an os: topic';

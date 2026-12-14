-- The one writer of what the system tells (PLAN.md §1, §2 E, N.2). A door that has changed a state — or that must
-- leave a record of something his eye is asked for — calls it, in its own transaction, once for that happening: it
-- says "look" through os.fn_look, writes the event's row and, asked to, raises the alert that names that event.
-- It answers the event's number. It is granted to no one: only the owner's own doors call it, and the door says
-- who acted — a door acts for a session's principal or for the agent whose run it serves, and knows which.
-- A send that fails never undoes the door's work: os.fn_look answers the server's code for it, and the event is
-- written all the same and carries that code in look_failed. The send comes first, so the row can say what became
-- of it; an event that is then refused takes the send back with it.
-- The topic is formed here, from the event's own company — never from a caller's text: the company's topic, or
-- os:shared where the event names no company (the shared org's; the holding as a company has its own).
create or replace function os.fn_event(type pg_catalog.text, actor pg_catalog.uuid, company pg_catalog.uuid, client pg_catalog.uuid, payload pg_catalog.jsonb, alert pg_catalog.bool) returns pg_catalog.int8
  language plpgsql security definer set search_path = pg_catalog, pg_temp
as $door$
declare
  failed pg_catalog.text;
  made   pg_catalog.int8;
begin
  if type is null then
    raise exception 'os.fn_event: an event names its type' using errcode = 'invalid_parameter_value';
  end if;
  if actor is null then
    raise exception 'os.fn_event: an event names who acted' using errcode = 'invalid_parameter_value';
  end if;
  if payload is null then
    raise exception 'os.fn_event: the payload is an object, empty when there is nothing to say' using errcode = 'invalid_parameter_value';
  end if;
  if alert is null then
    raise exception 'os.fn_event: whether an alert is raised is said, yes or no' using errcode = 'invalid_parameter_value';
  end if;
  failed := os.fn_look(case when company is null then 'os:shared' else 'os:company:' || company::pg_catalog.text end);
  insert into os.events (type, actor_id, company_id, client_id, payload, look_failed)
  values (type, actor, company, client, payload, failed)
  returning id into made;
  if alert then
    insert into os.alerts (id, event_id) values (pg_catalog.gen_random_uuid(), made);
  end if;
  return made;
end
$door$;
revoke all on function os.fn_event(pg_catalog.text, pg_catalog.uuid, pg_catalog.uuid, pg_catalog.uuid, pg_catalog.jsonb, pg_catalog.bool) from public;
comment on function os.fn_event(pg_catalog.text, pg_catalog.uuid, pg_catalog.uuid, pg_catalog.uuid, pg_catalog.jsonb, pg_catalog.bool) is 'door of doors: the one writer of an event — it says "look", writes the row and, asked to, raises the alert';

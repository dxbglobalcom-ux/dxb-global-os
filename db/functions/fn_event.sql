-- The one writer of what the system tells (PLAN.md §1, §2 E, N.2). A door that has changed a state — or that must
-- leave a record of something his eye is asked for — calls it, in its own transaction, once for that happening: it
-- says "look" through os.fn_look, writes the event's row and, asked to, raises the alert that names that event.
-- It answers the event's number. It is granted to no one: only the owner's own doors call it, and the door says
-- who acted — a door acts for a session's principal or for the agent whose run it serves, and knows which.
-- A class 40 error or cancellation during the send undoes the door's work. For other send failures,
-- os.fn_look returns the code recorded in look_failed. Refusing the event rolls back the send.
-- The caller names a part or its job alone. Read the scope before sending, so a missing row never asks a
-- surface to look. A part speaks on its job's topic. Without a job the topic is the company's, or os:shared
-- for the shared organisation when the event names no company.
create or replace function os.fn_event(type pg_catalog.text, actor pg_catalog.uuid, company pg_catalog.uuid, client pg_catalog.uuid, job pg_catalog.uuid, part pg_catalog.uuid, run pg_catalog.uuid, payload pg_catalog.jsonb, alert pg_catalog.bool) returns pg_catalog.int8
  language plpgsql security definer set search_path = pg_catalog, pg_temp
as $door$
declare
  failed pg_catalog.text;
  made   pg_catalog.int8;
begin
  if fn_event.type is null then
    raise exception 'os.fn_event: an event names its type' using errcode = 'invalid_parameter_value';
  end if;
  if actor is null then
    raise exception 'os.fn_event: an event names who acted' using errcode = 'invalid_parameter_value';
  end if;
  if fn_event.payload is null then
    raise exception 'os.fn_event: the payload is an object, empty when there is nothing to say' using errcode = 'invalid_parameter_value';
  end if;
  if alert is null then
    raise exception 'os.fn_event: whether an alert is raised is said, yes or no' using errcode = 'invalid_parameter_value';
  end if;

  if (part is not null and job is not null) or
     ((part is not null or job is not null) and (company is not null or client is not null)) then
    raise exception 'os.fn_event: name only the part or only the job' using errcode = 'invalid_parameter_value';
  end if;
  if pg_catalog.current_setting('transaction_isolation') <> 'read committed' then
    raise exception 'os.fn_event: law.read_committed: use a read committed transaction' using errcode = 'OS001';
  end if;
  -- The run names the cause. The part or job still decides the topic and scope.
  if run is not null and not exists (select 1 from os.runs r where r.id = run) then
    raise exception 'os.fn_event: the run has no row' using errcode = 'invalid_parameter_value';
  end if;
  if part is not null then
    select p.job_id into job from os.parts p where p.id = part;
    if not found then
      raise exception 'os.fn_event: the part has no row' using errcode = 'invalid_parameter_value';
    end if;
  end if;
  if job is not null then
    select j.company_id, j.client_id into company, client from os.jobs j where j.id = job;
    if not found then
      raise exception 'os.fn_event: the job has no row' using errcode = 'invalid_parameter_value';
    end if;
  end if;
  failed := os.fn_look(case when job is not null then 'os:job:' || job::pg_catalog.text
                            when company is not null then 'os:company:' || company::pg_catalog.text
                            else 'os:shared' end);
  insert into os.events as e (type, actor_id, company_id, client_id, job_id, part_id, run_id, payload, look_failed)
  values (fn_event.type, actor, company, client, job, part, run, fn_event.payload, failed)
  returning e.id into made;
  if alert then
    insert into os.alerts (id, event_id) values (pg_catalog.gen_random_uuid(), made);
  end if;
  return made;
end
$door$;
revoke all on function os.fn_event(pg_catalog.text, pg_catalog.uuid, pg_catalog.uuid, pg_catalog.uuid, pg_catalog.uuid, pg_catalog.uuid, pg_catalog.uuid, pg_catalog.jsonb, pg_catalog.bool) from public;
comment on function os.fn_event(pg_catalog.text, pg_catalog.uuid, pg_catalog.uuid, pg_catalog.uuid, pg_catalog.uuid, pg_catalog.uuid, pg_catalog.uuid, pg_catalog.jsonb, pg_catalog.bool) is 'door of doors: the one writer of an event — it says "look", writes the row and, asked to, raises the alert';

-- A move carries this transaction's event. A pause and a final submission
-- also carry its new request. Closure requires the proof written alongside it.
create or replace function os.fn_moved() returns pg_catalog.trigger
  language plpgsql security definer set search_path = pg_catalog, pg_temp
as $guard$
declare
  job_id_expected  pg_catalog.uuid;
  part_id_expected pg_catalog.uuid;
  wait_before      pg_catalog.text;
  wait_now         pg_catalog.text;
  prior_request    pg_catalog.uuid;
  next_request     pg_catalog.uuid;
  final_submission pg_catalog.bool := false;
  movement         pg_catalog.record;
  proof            pg_catalog.xid;
  witnesses        pg_catalog.xid[];
  inserted_by      pg_catalog.xid;
  top_id           pg_catalog.numeric;
  distance         pg_catalog.numeric;
begin
  if TG_WHEN <> 'AFTER' or TG_LEVEL <> 'ROW' or TG_OP not in ('INSERT', 'UPDATE') or TG_NARGS <> 2 then
    raise exception 'os.fn_moved: the trigger % on %.% must run after each insert or update and name the family and first status',
      TG_NAME, TG_TABLE_SCHEMA, TG_TABLE_NAME using errcode = 'trigger_protocol_violated';
  end if;
  if TG_ARGV[0] = 'job' then
    job_id_expected := new.id;
    wait_now := new.waits_on;
  else
    job_id_expected := new.job_id;
    part_id_expected := new.id;
    next_request := new.request_id;
    final_submission := new.status = 'done' and new.rule is not distinct from 'delivery.final';
  end if;
  if TG_OP = 'INSERT' then
    if new.status is distinct from TG_ARGV[1] or new.status_event_id is not null or next_request is not null then
      raise exception 'os.fn_moved: a row of %.% starts in its first status with no move', TG_TABLE_SCHEMA, TG_TABLE_NAME
        using errcode = 'restrict_violation';
    end if;
    return null;
  end if;
  if TG_ARGV[0] = 'job' then
    wait_before := old.waits_on;
  else
    prior_request := old.request_id;
  end if;
  if new.status = old.status and new.status_event_id is not distinct from old.status_event_id
     and wait_now is not distinct from wait_before and next_request is not distinct from prior_request then
    return null;
  end if;

  select e.xmin as writer, e.payload, e.run_id, e.actor_id into movement
    from os.events e
   where new.status <> old.status and e.id = new.status_event_id
     and (old.status_event_id is null or e.id > old.status_event_id)
     and e.type = TG_ARGV[0] || '.' || new.status
     and e.job_id = job_id_expected and e.part_id is not distinct from part_id_expected
     and e.payload ->> 'from' = old.status
     and e.happened_at >= pg_catalog.transaction_timestamp() - '24 hours'::pg_catalog.interval
     and (TG_ARGV[0] <> 'job' or
          (wait_now is null and not (e.payload ? 'on')) or e.payload ->> 'on' = wait_now);
  if not found then
    raise exception 'os.fn_moved: a change to %.% must name the event of this move in this transaction', TG_TABLE_SCHEMA, TG_TABLE_NAME
      using errcode = 'restrict_violation';
  end if;
  witnesses := array[movement.writer];

  if wait_now = 'ruling' then
    if not exists (
      select from os.screenings s
       where s.job_id = job_id_expected and s.answer = 'asked'
         and s.id::pg_catalog.text = movement.payload ->> 'screening'
         and s.subject = movement.payload ->> 'subject'
         and not exists (select from os.screening_answers a where a.screening_id = s.id)
    ) then
      raise exception 'os.fn_moved: os.jobs must name the open screening and its subject' using errcode = 'restrict_violation';
    end if;
  elsif wait_now = 'release' then
    select r.xmin into proof from os.action_requests r
     where r.job_id = job_id_expected and r.effect = 'delivery' and r.run_id = movement.run_id
       and r.id::pg_catalog.text = movement.payload ->> 'request'
       and r.requested_by = movement.actor_id and old.status = 'working'
       and not exists (select from os.action_requests n where n.effect = r.effect and n.line = r.line and n.previous = r.id)
       and not exists (select from os.releases a where a.request_id = r.id)
       and not exists (select from os.action_voids v where v.request_id = r.id);
    witnesses := pg_catalog.array_append(witnesses, proof);
  elsif TG_ARGV[0] = 'job' and new.status in ('delivered','closed') then
    select c.xmin into proof from os.job_completions c
     where c.job_id = job_id_expected and c.actor_id = movement.actor_id
       and c.completed_at >= pg_catalog.transaction_timestamp() - '24 hours'::pg_catalog.interval
       and ((c.kind = 'use' and new.own and old.status = 'working' and new.status = 'closed') or
            (c.kind <> 'use' and not new.own and
             ((old.status = 'working' and new.status = 'delivered') or
              (old.status = 'delivered' and new.status = 'closed'))));
    witnesses := pg_catalog.array_append(witnesses, proof);
  elsif prior_request is not null then
    -- Waiting survives a propagated block. Repair returns to waiting,
    -- and only the move out of waiting to ready can remove the pointer.
    if movement.payload ->> 'request' is distinct from prior_request::pg_catalog.text or not (
      (next_request is not distinct from prior_request and
       ((old.status = 'waiting' and new.status = 'blocked') or (old.status = 'blocked' and new.status = 'waiting'))) or
      (next_request is null and old.status = 'waiting' and new.status = 'ready')
    ) then
      raise exception 'os.fn_moved: os.parts must preserve the identity of a waiting request'
        using errcode = 'restrict_violation';
    end if;
  elsif next_request is not null or final_submission then
    select r.xmin into proof from os.action_requests r join os.runs u on u.id = r.run_id
     where r.job_id = job_id_expected and r.part_id = part_id_expected and r.run_id = movement.run_id
       and r.requested_by = movement.actor_id and r.id::pg_catalog.text = movement.payload ->> 'request'
       and old.status = 'working' and (
         (r.purpose = 'sample' and r.id = next_request and new.status = 'waiting' and u.outcome = 'paused') or
         (r.purpose = 'final' and final_submission and u.outcome = 'done'));
    witnesses := pg_catalog.array_append(witnesses, proof);
  end if;

  -- xmin has only the low 32 bits. Count forward from our full number to include children even
  -- across a wrap. The other half of the circle is older, never a child of this transaction.
  top_id := pg_catalog.pg_current_xact_id()::pg_catalog.text::pg_catalog.numeric;
  foreach inserted_by in array witnesses loop
    distance := pg_catalog.mod(inserted_by::pg_catalog.text::pg_catalog.numeric
                               - pg_catalog.mod(top_id, 4294967296) + 4294967296, 4294967296);
    if distance is null or distance >= 2147483648 or
       pg_catalog.pg_xact_status((top_id + distance)::pg_catalog.text::pg_catalog.xid8) is distinct from 'in progress' then
      raise exception 'os.fn_moved: a change to %.% must name the event and evidence of this move in this transaction',
        TG_TABLE_SCHEMA, TG_TABLE_NAME using errcode = 'restrict_violation';
    end if;
  end loop;
  return null;
end
$guard$;
revoke all on function os.fn_moved() from public;
comment on function os.fn_moved() is 'guard: bind each movement to its own event, request and completion evidence';

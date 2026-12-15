-- A row starts without a move. From then on its status and the number of its event change together, and
-- the event must tell this very move. The number only goes forward, so even a second trip between the same
-- two statuses in one transaction calls for another event. Only a job has a wait to bind as well.
-- Time alone cannot identify our event. Its insertion must still be in progress, and comparing its
-- inserting transaction with the top one alone would refuse a savepoint or a nested block.
-- This guard holds the bond for everyone, including the owner. Which moves the law allows is the doors'
-- judgement. The reading of the files checks that only those doors make moves.
create or replace function os.fn_moved() returns pg_catalog.trigger
  language plpgsql security definer set search_path = pg_catalog, pg_temp
as $guard$
declare
  job_id_expected  pg_catalog.uuid;
  part_id_expected pg_catalog.uuid;
  wait_before      pg_catalog.text;
  wait_now         pg_catalog.text;
  inserted_by      pg_catalog.xid;
  top_id           pg_catalog.numeric;
  distance         pg_catalog.numeric;
begin
  if TG_WHEN <> 'AFTER' or TG_LEVEL <> 'ROW' or TG_OP not in ('INSERT', 'UPDATE') or TG_NARGS <> 2 then
    raise exception 'os.fn_moved: the trigger % on %.% must run after each insert or update and name the family and first status',
      TG_NAME, TG_TABLE_SCHEMA, TG_TABLE_NAME using errcode = 'trigger_protocol_violated';
  end if;
  if TG_OP = 'INSERT' then
    if new.status is distinct from TG_ARGV[1] or new.status_event_id is not null then
      raise exception 'os.fn_moved: a row of %.% starts in its first status with no move', TG_TABLE_SCHEMA, TG_TABLE_NAME
        using errcode = 'restrict_violation';
    end if;
    return null;
  end if;

  if TG_ARGV[0] = 'job' then
    job_id_expected := new.id;
    wait_before := old.waits_on;
    wait_now := new.waits_on;
  else
    job_id_expected := new.job_id;
    part_id_expected := new.id;
  end if;
  if new.status = old.status and new.status_event_id is not distinct from old.status_event_id
     and wait_now is not distinct from wait_before then
    return null;
  end if;

  if new.status <> old.status and new.status_event_id is not null
     and (old.status_event_id is null or new.status_event_id > old.status_event_id) then
    select e.xmin into inserted_by
      from os.events e
     where e.id = new.status_event_id and e.type = TG_ARGV[0] || '.' || new.status
       and e.job_id = job_id_expected and e.part_id is not distinct from part_id_expected
       and e.payload ->> 'from' = old.status
       -- The row keeps only the low half of the transaction number, so a wrap could bring back an old event.
       and e.happened_at >= pg_catalog.transaction_timestamp() - '24 hours'::pg_catalog.interval
       and (TG_ARGV[0] <> 'job' or
            (wait_now is null and not (e.payload ? 'on')) or e.payload ->> 'on' = wait_now);
    if found then
      -- xmin has only the low 32 bits. Count forward from our full number to include children even
      -- across a wrap. The other half of the circle is older, never a child of this transaction.
      top_id := pg_catalog.pg_current_xact_id()::pg_catalog.text::pg_catalog.numeric;
      distance := pg_catalog.mod(inserted_by::pg_catalog.text::pg_catalog.numeric
                                 - pg_catalog.mod(top_id, 4294967296) + 4294967296, 4294967296);
      if distance < 2147483648 then
        if pg_catalog.pg_xact_status((top_id + distance)::pg_catalog.text::pg_catalog.xid8) = 'in progress' then
          return null;
        end if;
      end if;
    end if;
  end if;
  raise exception 'os.fn_moved: a change to %.% must name the event of this move in this transaction', TG_TABLE_SCHEMA, TG_TABLE_NAME
    using errcode = 'restrict_violation';
end
$guard$;
revoke all on function os.fn_moved() from public;
comment on function os.fn_moved() is 'guard: a job or part changes status only with the event of that move in this transaction';

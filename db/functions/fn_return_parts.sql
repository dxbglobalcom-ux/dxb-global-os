-- The caller holds the job. Never reopen a predecessor while completed
-- work still depends on it. Repair and an outstanding sending retain priority.
create or replace function os.fn_return_parts(job pg_catalog.uuid, actor pg_catalog.uuid) returns pg_catalog.bool
  language plpgsql security definer set search_path = pg_catalog, pg_temp
as $door$
declare
  item pg_catalog.record;
  affected pg_catalog.uuid[];
  child pg_catalog.uuid;
  witness pg_catalog.int8;
begin
  if not exists (select 1 from os.jobs j where j.id = $1 and j.status in ('working', 'waiting')) then
    return false;
  end if;
  for item in
    select p.id, p.status, q.id as request
      from os.parts p join os.action_requests q on q.part_id = p.id and q.job_id = p.job_id
     where p.job_id = $1 and q.effect = 'delivery'
       and ((p.status = 'waiting' and p.request_id = q.id and
             os.fn_action_status(q.id) in ('rejected', 'void', 'sent', 'not_sent')) or
            (p.status = 'done' and q.purpose = 'final' and
             os.fn_action_status(q.id) in ('rejected', 'void', 'not_sent') and
             exists (select 1 from os.events e where e.id = p.status_event_id and e.run_id = q.run_id
                       and e.payload ->> 'request' = q.id::pg_catalog.text)))
       and not exists (select 1 from os.action_requests n where n.effect = q.effect and n.line = q.line and n.previous = q.id)
       and not exists (select 1 from os.part_dependencies d join os.parts n on n.id = d.needs_id
                        where d.part_id = p.id and n.status <> 'done')
     order by q.number
  loop
    if item.status = 'done' then
      perform os.part_transition(item.id, 'waiting', $2, null, null);
    end if;
    perform os.part_transition(item.id, 'ready', $2, null, null);
    return true;
  end loop;

  for item in
    select distinct p.id, p.status, p.status_event_id
      from os.job_corrections c join os.parts p on p.id = c.part_id
     where c.job_id = $1 and p.request_id is null and p.status in ('ready', 'done', 'waiting')
       and not exists (select 1 from os.correction_returns k where k.correction_id = c.id)
       and exists (select 1 from os.reply_dispositions d
                    where d.source_id = c.source_id and d.source_key = c.source_key and d.kind = 'correction')
     order by p.id
  loop
    affected := array(
      with recursive after_gate(id) as (
        select item.id union
        select d.part_id from after_gate g join os.part_dependencies d on d.needs_id = g.id where d.job_id = $1
      )
      select p.id from after_gate g join os.parts p on p.id = g.id where p.job_id = $1
    );
    if exists (select 1 from os.parts p where p.id = any(affected)
                and (p.status in ('working', 'blocked', 'failed') or p.request_id is not null))
       or exists (select 1 from os.action_requests q where q.job_id = $1 and q.part_id = any(affected)
                   and os.fn_action_status(q.id) in ('executing', 'unknown', 'queued', 'pending', 'deferred'))
       or exists (select 1 from os.part_dependencies d join os.parts p on p.id = d.needs_id
                   where d.part_id = item.id and p.status <> 'done') then
      continue;
    end if;
    -- The induced graph is acyclic. Removing a completed leaf first also
    -- handles a shared subgraph without moving a part twice.
    loop
      select p.id into child from os.parts p where p.id = any(affected) and p.status = 'done'
        and not exists (select 1 from os.part_dependencies d join os.parts x on x.id = d.part_id
                         where d.needs_id = p.id and x.status in ('working', 'done'))
        order by p.id limit 1;
      exit when not found;
      perform os.part_transition(child, 'waiting', $2, null, null);
    end loop;
    witness := item.status_event_id;
    if item.status <> 'ready' then
      witness := os.part_transition(item.id, 'ready', $2, null, null);
    end if;
    insert into os.correction_returns(correction_id, job_id, event_id)
      select c.id, $1, witness from os.job_corrections c
       where c.job_id = $1 and c.part_id = item.id
         and not exists (select 1 from os.correction_returns k where k.correction_id = c.id)
         and exists (select 1 from os.reply_dispositions d
                      where d.source_id = c.source_id and d.source_key = c.source_key and d.kind = 'correction');
    return true;
  end loop;
  return false;
end
$door$;
revoke all on function os.fn_return_parts(pg_catalog.uuid, pg_catalog.uuid) from public;
comment on function os.fn_return_parts(pg_catalog.uuid, pg_catalog.uuid) is 'door of doors: return a resolved part or reopen disputed work in reverse dependency order';

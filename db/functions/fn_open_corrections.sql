-- Count each correction once. Returning the gate to its owner does not settle it.
-- The new producer must have worked from a spec carrying the correction. A second
-- receipt of the old version or a later spec cannot lend that proof to an old yes.
create or replace function os.fn_open_corrections(job pg_catalog.uuid)
  returns table (correction_id pg_catalog.uuid, part_id pg_catalog.uuid)
  language sql stable security definer set search_path = pg_catalog, pg_temp
as $door$
  select c.id, c.part_id
    from os.job_corrections c
   where c.job_id = $1 and not exists (
     select 1
       from os.correction_inputs i
       join os.desk_entries e on e.job_id = i.job_id and e.number = i.spec and e.kind = 'spec' and not e.closes
       join os.artifacts v on v.job_id = e.job_id and v.part_id = e.part_id
       join os.runs r on r.id = v.run_id and r.claimed_at >= e.written_at
       join os.action_requests q on q.job_id = v.job_id and q.artifact = v.number and q.purpose = 'sample'
       join os.delivery_receipts s on s.request_id = q.id
       join os.asks a on a.sending = q.id and a.part_id = c.part_id
       join os.approvals y on y.ask_id = a.id and y.approved and y.artifact = v.number
      where i.job_id = c.job_id and i.correction_id = c.id and q.part_id = c.part_id
        and q.artifact <> c.artifact and s.sent_at > c.received_at and y.received_at > c.received_at
        and not exists (
          select 1 from os.desk_entries n
           where n.job_id = e.job_id and n.replaces = e.number and n.written_at <= r.claimed_at
        )
   )
$door$;
revoke all on function os.fn_open_corrections(pg_catalog.uuid) from public;
comment on function os.fn_open_corrections(pg_catalog.uuid) is 'door of doors: list the covered corrections still owed on this job';

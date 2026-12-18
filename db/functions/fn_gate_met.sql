-- Look at the newest question first. A refusal or a question still open
-- leaves this gate unmet even when an earlier answer was yes.
create or replace function os.fn_gate_met(part pg_catalog.uuid) returns pg_catalog.int4
  language plpgsql stable security definer set search_path = pg_catalog, pg_temp
as $door$
begin
  return (select coalesce(c.picked, a.artifact)
    from (
      select q.id, q.job_id, q.part_id, q.sending from os.asks q where q.part_id = $1 order by q.number desc limit 1
    ) latest
    left join os.choices c on c.ask_id = latest.id
    left join os.approvals a on a.ask_id = latest.id and a.approved
      and not os.fn_reply_pending(latest.job_id)
      and not exists (select 1 from os.fn_open_corrections(latest.job_id) x where x.part_id = latest.part_id)
      and exists (
        select 1 from os.action_requests q join os.delivery_receipts s on s.request_id = q.id
          join os.ask_versions v on v.ask_id = latest.id and v.artifact = s.artifact
         where q.id = latest.sending and q.job_id = latest.job_id and q.part_id = latest.part_id
           and q.purpose = 'sample' and a.artifact = s.artifact
           and not exists (
             select 1 from os.action_requests n where n.job_id = q.job_id and n.part_id = q.part_id
               and n.purpose = 'sample' and n.number > q.number
               and os.fn_action_status(n.id) not in ('rejected', 'void', 'not_sent')
           )
      ));
end
$door$;
revoke all on function os.fn_gate_met(pg_catalog.uuid) from public;
comment on function os.fn_gate_met(pg_catalog.uuid) is 'door of doors: give the version chosen or approved on the latest question of a gate';

-- Walk the graph only if a message or correction exists. The gate can still
-- ask about a confirmed sending and run the next round of work before it.
create or replace function os.fn_dependent_held(job pg_catalog.uuid, part pg_catalog.uuid)
  returns pg_catalog.bool
  language plpgsql stable security definer set search_path = pg_catalog, pg_temp
as $door$
begin
  if not os.fn_reply_pending(job) and not exists (
    select 1 from os.job_corrections c where c.job_id = fn_dependent_held.job
  ) then
    return false;
  end if;
  return exists (
    with recursive required(id) as (
      select d.needs_id from os.part_dependencies d where d.part_id = fn_dependent_held.part
      union
      select d.needs_id from required r join os.part_dependencies d on d.part_id = r.id
    )
    select 1 from required n join os.parts p on p.id = n.id
     where p.job_id = fn_dependent_held.job and p.rule = 'client.approval' and
       (os.fn_reply_pending(p.job_id) or exists (
         select 1 from os.fn_open_corrections(p.job_id) c where c.part_id = p.id
       ))
  );
end
$door$;
revoke all on function os.fn_dependent_held(pg_catalog.uuid, pg_catalog.uuid) from public;
comment on function os.fn_dependent_held(pg_catalog.uuid, pg_catalog.uuid) is 'door of doors: hold dependents of an unsettled client gate';

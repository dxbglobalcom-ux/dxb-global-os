-- Removing withdrawals before finding the last version would bring an old fact back.
create or replace function os.fn_memory_in_force(company pg_catalog.uuid, client pg_catalog.uuid,
  wanted_kind pg_catalog.text, wanted_key pg_catalog.text) returns table (
  proposal pg_catalog.uuid, kind pg_catalog.text, key pg_catalog.text, version pg_catalog.int4, front pg_catalog.bool)
  language plpgsql stable security definer set search_path = pg_catalog, pg_temp
as $door$
begin
  return query
    select m.proposal, m.kind, m.key, m.version, m.front
      from os.fn_memory_last(fn_memory_in_force.company, fn_memory_in_force.client,
                             fn_memory_in_force.wanted_kind, fn_memory_in_force.wanted_key) m
     where not m.withdraws;
exception when invalid_parameter_value then
  raise exception using errcode = sqlstate,
    message = pg_catalog.replace(sqlerrm, 'os.fn_memory_last:', 'os.fn_memory_in_force:');
end
$door$;
revoke all on function os.fn_memory_in_force(pg_catalog.uuid, pg_catalog.uuid, pg_catalog.text, pg_catalog.text) from public;
comment on function os.fn_memory_in_force(pg_catalog.uuid, pg_catalog.uuid, pg_catalog.text, pg_catalog.text) is 'door of doors: give only the names still in force and the proposals that supply their words';

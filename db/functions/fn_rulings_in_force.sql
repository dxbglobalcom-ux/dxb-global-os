-- Choose the last version before testing withdrawal or reach. Sort only
-- its key, version and id, leaving the words on the row until it is chosen.
create or replace function os.fn_rulings_in_force() returns table (
  id pg_catalog.uuid, number pg_catalog.int8, key pg_catalog.text, version pg_catalog.int4,
  covers pg_catalog.text, reach pg_catalog.text, refuses pg_catalog.bool)
  language sql stable security definer set search_path = pg_catalog, pg_temp
as $door$
  select r.id, r.number, r.key, r.version, r.covers, r.reach, r.refuses
    from (
      select distinct on (v.key) v.id from os.rulings v order by v.key desc, v.version desc
    ) latest join os.rulings r on r.id = latest.id
   where not r.withdraws
$door$;
revoke all on function os.fn_rulings_in_force() from public;
comment on function os.fn_rulings_in_force() is 'door of doors: give the last version of each ruling still in force';

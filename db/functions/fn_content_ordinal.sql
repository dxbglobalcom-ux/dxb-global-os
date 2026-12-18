-- All attempts are serialized by the same job lock.
create or replace function os.fn_content_ordinal(job pg_catalog.uuid) returns pg_catalog.int8
  language sql stable security definer set search_path = pg_catalog, pg_temp
as $door$
  select 1 + greatest(0,
    (select pg_catalog.max(r.ordinal) from os.delivery_reads r where r.job_id = $1),
    (select pg_catalog.max(f.ordinal) from os.delivery_faults f where f.job_id = $1))
$door$;
revoke all on function os.fn_content_ordinal(pg_catalog.uuid) from public;
comment on function os.fn_content_ordinal(pg_catalog.uuid) is 'door of doors: next job-local reading or fault number under the job lock';

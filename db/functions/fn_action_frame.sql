create or replace function os.fn_action_frame(fields pg_catalog.text[]) returns pg_catalog.text
  language sql immutable security definer set search_path = pg_catalog, pg_temp
as $door$
select coalesce(pg_catalog.string_agg(
    case when f.value is null then '-' else
      pg_catalog.octet_length(pg_catalog.convert_to(f.value, 'UTF8'))::pg_catalog.text || '/' || f.value end,
    '' order by f.pos), '')
  from pg_catalog.unnest($1) with ordinality f(value, pos)
$door$;
revoke all on function os.fn_action_frame(pg_catalog.text[]) from public;
comment on function os.fn_action_frame(pg_catalog.text[]) is 'door of doors: frame ordered UTF-8 fields with explicit nulls and byte lengths';

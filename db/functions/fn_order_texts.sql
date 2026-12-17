-- Only the first entries hold the order as given. Keep each text separate
-- so a phrase cannot begin in one and end in the next.
create or replace function os.fn_order_texts(job pg_catalog.uuid) returns table (
  place pg_catalog.int4, name pg_catalog.text, words pg_catalog.text)
  language plpgsql stable security definer set search_path = pg_catalog, pg_temp
as $door$
declare
  title pg_catalog.text;
  original pg_catalog.text;
  terms pg_catalog.jsonb;
  item pg_catalog.text;
begin
  select e.headline, e.body into title, original from os.desk_entries e
   where e.job_id = fn_order_texts.job and e.kind = 'brief' and e.replaces is null;
  if not found then
    return;
  end if;
  select e.body::pg_catalog.jsonb into terms from os.desk_entries e
   where e.job_id = fn_order_texts.job and e.kind = 'terms' and e.replaces is null;
  if not found then
    return;
  end if;

  return query values (1, 'headline', title), (2, 'words', original),
                      (3, 'output', terms ->> 'output'), (4, 'done', terms ->> 'done'),
                      (5, 'measure', terms ->> 'measure');
  fn_order_texts.place := 5;
  if terms ->> 'budget' is not null then
    fn_order_texts.place := 6;
    fn_order_texts.name := 'budget';
    fn_order_texts.words := terms ->> 'budget';
    return next;
  end if;
  fn_order_texts.name := 'assumption';
  for item in select a.value from pg_catalog.jsonb_array_elements_text(terms -> 'assumptions') a loop
    fn_order_texts.place := fn_order_texts.place + 1;
    fn_order_texts.words := item;
    return next;
  end loop;
end
$door$;
revoke all on function os.fn_order_texts(pg_catalog.uuid) from public;
comment on function os.fn_order_texts(pg_catalog.uuid) is 'door of doors: give the separate texts of the first brief and terms in order';

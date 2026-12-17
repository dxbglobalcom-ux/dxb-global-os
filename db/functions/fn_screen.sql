-- STABLE keeps the watermark, versions and terms on one snapshot through
-- the whole call. No sort or join carries the texts or their places.
create or replace function os.fn_screen(words pg_catalog.text[], own pg_catalog.bool) returns table (
  reaches pg_catalog.bool, ruling_at pg_catalog.int8, rulings pg_catalog.uuid[], terms pg_catalog.int4[])
  language plpgsql stable security definer set search_path = pg_catalog, pg_temp
as $door$
declare
  original pg_catalog.text;
  form     pg_catalog.text;
  forms    pg_catalog.text[] := '{}';
  folded   pg_catalog.text[] := '{}';
  ruling   pg_catalog.uuid;
  entry    os.ruling_terms;
  needle   pg_catalog.text;
  coarse   pg_catalog.text;
  letters  pg_catalog.text;
begin
  if fn_screen.own is null or pg_catalog.array_ndims(words) is distinct from 1 or
     pg_catalog.cardinality(words) = 0 then
    raise exception 'os.fn_screen: give a list of texts and say whose work it is' using errcode = 'invalid_parameter_value';
  end if;
  if pg_catalog.array_position(words, null) is not null then
    raise exception 'os.fn_screen: give a text in every position' using errcode = 'invalid_parameter_value';
  end if;
  foreach original in array words loop
    form := os.fn_screen_form(original);
    forms := pg_catalog.array_append(forms, form);
    folded := pg_catalog.array_append(folded, pg_catalog.translate(form, 'Iı', 'ii'));
  end loop;

  select pg_catalog.max(r.number) into fn_screen.ruling_at from os.rulings r;
  fn_screen.reaches := false;
  fn_screen.rulings := '{}';
  fn_screen.terms := '{}';
  for ruling in
    select r.id from os.fn_rulings_in_force() r
     where r.reach in ('all', case when fn_screen.own then 'own' else 'client' end)
     order by r.key collate pg_catalog."C"
  loop
    fn_screen.reaches := true;
    -- The first hit in signed order supplies the one number we keep.
    <<search_terms>>
    for entry in
      select t.* from os.ruling_terms t where t.ruling_id = ruling order by t.number
    loop
      needle := os.fn_screen_form(entry.phrase);
      continue when needle = '';
      needle := case entry.match when 'word' then needle when 'start' then pg_catalog.rtrim(needle)
                     else pg_catalog.btrim(needle) end;
      coarse := pg_catalog.translate(needle, 'Iı', 'ii');
      -- A folded miss is final. Only capital I can stand for either
      -- small letter. No operator or placeholder survives the form.
      letters := pg_catalog.replace(pg_catalog.replace(pg_catalog.replace(pg_catalog.replace(
        needle, 'I', '#'), 'i', '[iI]'), 'ı', '[ıI]'), '#', '[Iiı]');
      for idx in 1 .. pg_catalog.cardinality(forms) loop
        continue when pg_catalog.strpos(folded[idx], coarse) = 0;
        if forms[idx] collate pg_catalog."C" ~ letters then
          fn_screen.rulings := pg_catalog.array_append(fn_screen.rulings, ruling);
          fn_screen.terms := pg_catalog.array_append(fn_screen.terms, entry.number);
          exit search_terms;
        end if;
      end loop;
    end loop search_terms;
  end loop;
  return next;
end
$door$;
revoke all on function os.fn_screen(pg_catalog.text[], pg_catalog.bool) from public;
comment on function os.fn_screen(pg_catalog.text[], pg_catalog.bool) is 'door of doors: mark each matching ruling with its lowest term number';

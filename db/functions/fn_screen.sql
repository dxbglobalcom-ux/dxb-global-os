-- STABLE keeps the watermark, versions and terms on one snapshot through
-- the whole call. No sort or join carries the texts or their places.
create or replace function os.fn_screen(words pg_catalog.text[], own pg_catalog.bool) returns table (
  answer pg_catalog.text, ruling_at pg_catalog.int8, rulings pg_catalog.uuid[], terms pg_catalog.int4[])
  language plpgsql stable security definer set search_path = pg_catalog, pg_temp
as $door$
declare
  original pg_catalog.text;
  form     pg_catalog.text;
  forms    pg_catalog.text[] := '{}';
  folded   pg_catalog.text[] := '{}';
  offsets  pg_catalog.int4[] := array[0];
  total    pg_catalog.int4 := 0;
  word_end pg_catalog.int4[];
  edge     pg_catalog.int4;
  token    pg_catalog.text;
  ruling   pg_catalog.uuid;
  entry    os.ruling_terms;
  entries  os.ruling_terms[];
  highest  pg_catalog.int4;
  phase    pg_catalog.text;
  needle   pg_catalog.text;
  coarse   pg_catalog.text;
  letters  pg_catalog.text;
  width    pg_catalog.int4;
  fragment pg_catalog.text;
  at_place pg_catalog.int4;
  first_letter pg_catalog.int4;
  last_letter  pg_catalog.int4;
  has_clear    pg_catalog.bool[];
  clear_end    pg_catalog.int4[];
  furthest     pg_catalog.int4;
  heard        pg_catalog.bool;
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
    -- Separate searches, shared coordinates. An end in one text is
    -- strictly before every letter in the next, even with empty texts.
    total := total + pg_catalog.char_length(form);
    offsets := pg_catalog.array_append(offsets, total);
  end loop;

  select pg_catalog.max(r.number) into fn_screen.ruling_at from os.rulings r;
  fn_screen.answer := 'none';
  fn_screen.rulings := '{}';
  fn_screen.terms := '{}';
  for ruling in
    select r.id from os.fn_rulings_in_force() r
     where r.reach in ('all', case when fn_screen.own then 'own' else 'client' end)
     order by r.key collate pg_catalog."C"
  loop
    if fn_screen.answer = 'none' then
      fn_screen.answer := 'passed';
    end if;
    -- The signed numbers are bounded by 1000. Read once and index by
    -- number so an early winner never needs the later terms' forms.
    entries := '{}';
    highest := 0;
    for entry in select t.* from os.ruling_terms t where t.ruling_id = ruling loop
      entries[entry.number] := entry;
      highest := greatest(highest, entry.number);
    end loop;
    continue when highest = 0;

    has_clear := '{}';
    clear_end := null;
    <<effects>>
    foreach phase in array array['clear', 'refuse', 'ask'] loop
      exit when phase = 'ask' and fn_screen.answer = 'refused';
      for n in 1 .. highest loop
        continue when (entries[n]).effect is distinct from phase;
        entry := entries[n];
        needle := os.fn_screen_form(entry.phrase);
        continue when needle = '';
        needle := case entry.match when 'word' then needle when 'start' then pg_catalog.rtrim(needle)
                       else pg_catalog.btrim(needle) end;
        width := pg_catalog.char_length(needle);
        coarse := pg_catalog.translate(needle, 'Iı', 'ii');
        -- A folded miss is final. The exact pattern distinguishes the
        -- small letters. No operator or placeholder survives the form.
        letters := pg_catalog.replace(pg_catalog.replace(pg_catalog.replace(pg_catalog.replace(
          needle, 'I', '#'), 'i', '[iI]'), 'ı', '[ıI]'), '#', '[Iiı]');
        heard := false;
        for idx in 1 .. pg_catalog.cardinality(forms) loop
          continue when pg_catalog.strpos(folded[idx], coarse) = 0;
          if phase <> 'clear' and has_clear[idx] is not true then
            -- With no clear, even a dense hit needs no positions.
            heard := forms[idx] collate pg_catalog."C" ~ letters;
            exit when heard;
            continue;
          end if;

          -- Map each letter to its word's end at most once per call.
          -- One blank precedes each word and one ends a nonempty form.
          if entry.match = 'start' and word_end is null then
            word_end := pg_catalog.array_fill(0, array[total]);
            for k in 1 .. pg_catalog.cardinality(forms) loop
              edge := offsets[k];
              foreach token in array pg_catalog.string_to_array(pg_catalog.btrim(forms[k]), ' ') loop
                last_letter := edge + 1 + pg_catalog.char_length(token);
                for pos in edge + 2 .. last_letter loop
                  word_end[pos] := last_letter;
                end loop;
                edge := last_letter;
              end loop;
            end loop;
          end if;

          -- Split before each match without consuming shared letters
          -- or blanks. The sentinel makes the first split interior and
          -- the running length the one-based start. Skip the final tail.
          at_place := offsets[idx];
          foreach fragment in array pg_catalog.regexp_split_to_array(
            ('!' || forms[idx]) collate pg_catalog."C", '(?=' || letters || ')') loop
            at_place := at_place + pg_catalog.char_length(fragment);
            exit when at_place > offsets[idx + 1];
            first_letter := at_place + case when entry.match = 'anywhere' then 0 else 1 end;
            last_letter := at_place + width - case when entry.match = 'word' then 2 else 1 end;
            if entry.match = 'start' then
              last_letter := word_end[last_letter];
            end if;

            if phase = 'clear' then
              has_clear[idx] := true;
              if clear_end is null then
                clear_end := pg_catalog.array_fill(0, array[total]);
              end if;
              if last_letter > clear_end[first_letter] then
                clear_end[first_letter] := last_letter;
              end if;
            elsif last_letter > clear_end[first_letter] then
              heard := true;
              exit;
            end if;
          end loop;
          exit when heard;
        end loop;

        if heard then
          -- A later ruling can displace all earlier questions at once.
          if phase = 'refuse' and fn_screen.answer = 'asked' then
            fn_screen.rulings := '{}';
            fn_screen.terms := '{}';
          end if;
          fn_screen.answer := case phase when 'refuse' then 'refused' else 'asked' end;
          fn_screen.rulings := pg_catalog.array_append(fn_screen.rulings, ruling);
          fn_screen.terms := pg_catalog.array_append(fn_screen.terms, n);
          exit effects;
        end if;
      end loop;

      if phase = 'clear' and clear_end is not null then
        -- At each possible start keep the furthest end of ONE clear
        -- starting here or earlier. Two partial covers never add up.
        furthest := 0;
        for pos in 1 .. total loop
          if clear_end[pos] > furthest then
            furthest := clear_end[pos];
          else
            clear_end[pos] := furthest;
          end if;
        end loop;
      end if;
    end loop effects;
  end loop;
  return next;
end
$door$;
revoke all on function os.fn_screen(pg_catalog.text[], pg_catalog.bool) from public;
comment on function os.fn_screen(pg_catalog.text[], pg_catalog.bool) is 'door of doors: screen separate texts and name only the winning versions and term numbers';

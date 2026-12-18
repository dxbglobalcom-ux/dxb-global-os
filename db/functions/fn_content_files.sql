-- A manifest has a header, one hash/length/path line per file and a
-- final line feed. Keep each projection local to one file. No query
-- sorts, joins or unnests the caller's bytes.
create or replace function os.fn_content_files(job pg_catalog.uuid, artifact pg_catalog.int4,
  contents pg_catalog.bytea[], door pg_catalog.text, out texts pg_catalog.text[],
  out substantive pg_catalog.bool, out needs_review pg_catalog.bool)
  language plpgsql stable security definer set search_path = pg_catalog, pg_temp
as $door$
declare
  lines pg_catalog.text[];
  line pg_catalog.text;
  path pg_catalog.text;
  file_bytes pg_catalog.bytea;
  total pg_catalog.int8 := 0;
  declared pg_catalog.int8 := 0;
  count_chars pg_catalog.int4 := 0;
  pos pg_catalog.int4 := 1;
  declared_text pg_catalog.bool;
  escaped pg_catalog.text;
  projection pg_catalog.text;
  decoded pg_catalog.text;
  zeroes pg_catalog.bool;
  slash constant pg_catalog.text := pg_catalog.chr(92);
  literal_slash constant pg_catalog.text := pg_catalog.chr(128);
  non_printing constant pg_catalog.text := E'\\\\[0-7]{3}|[\\u0001-\\u001f\\u007f]';
begin
  if pg_catalog.array_ndims(contents) is distinct from 1 or pg_catalog.array_lower(contents, 1) <> 1 then
    raise exception 'os.%: give one nonempty list in manifest order', door using errcode = 'invalid_parameter_value';
  end if;
  if pg_catalog.cardinality(contents) > 2000 then
    raise exception 'os.%: screen.too_large: too many files', door using errcode = 'OS001';
  end if;
  select pg_catalog.string_to_array(v.files, E'\n') into strict lines from os.artifacts v
   where v.job_id = fn_content_files.job and v.number = fn_content_files.artifact;
  if pg_catalog.cardinality(contents) + 2 <> pg_catalog.cardinality(lines) then
    raise exception 'os.%: screen.bad_contents: the files do not match the manifest', door using errcode = 'OS001';
  end if;
  foreach file_bytes in array contents loop
    if file_bytes is null then
      raise exception 'os.%: give bytes at every position', door using errcode = 'invalid_parameter_value';
    end if;
    pos := pos + 1;
    total := total + pg_catalog.octet_length(file_bytes);
    declared := declared + pg_catalog.split_part(lines[pos], ' ', 2)::pg_catalog.int8;
    if total > 16777216 or declared > 16777216 then
      raise exception 'os.%: screen.too_large: the bundle exceeds the byte limit', door using errcode = 'OS001';
    end if;
  end loop;

  pos := 1;
  foreach file_bytes in array contents loop
    pos := pos + 1;
    line := lines[pos];
    if pg_catalog.octet_length(file_bytes) <> pg_catalog.split_part(line, ' ', 2)::pg_catalog.int8 or
       pg_catalog.encode(pg_catalog.sha256(file_bytes), 'hex') <> pg_catalog.left(line, 64) then
      raise exception 'os.%: screen.bad_contents: the files do not match the manifest', door using errcode = 'OS001';
    end if;
  end loop;

  texts := '{}';
  substantive := false;
  needs_review := false;
  pos := 1;
  foreach file_bytes in array contents loop
    pos := pos + 1;
    path := pg_catalog.split_part(lines[pos], ' ', 3);
    declared_text := path collate pg_catalog."C" ~ '[.](txt|html|css|js)$';

    -- Escape encodes zero and high bytes as octal and doubles each
    -- literal backslash. Protect the latter with a non-ASCII sentinel,
    -- impossible in escape output, before treating each octal as one byte.
    escaped := pg_catalog.replace(pg_catalog.encode(file_bytes, 'escape'), slash || slash, literal_slash);
    zeroes := pg_catalog.strpos(escaped, slash || '000') > 0;
    if os.fn_looks_secret(path) then
      raise exception 'os.%: screen.looks_secret: check the delivery', door using errcode = 'OS001';
    end if;
    -- If there are no zeroes, the two projections are identical.
    for pass in 1 .. (case when zeroes then 2 else 1 end) loop
      projection := case when pass = 1 then escaped else pg_catalog.replace(escaped, slash || '000', '') end;
      projection := pg_catalog.regexp_replace(projection collate pg_catalog."C", non_printing, ' ', 'g');
      projection := pg_catalog.replace(projection, literal_slash, slash);
      if os.fn_looks_secret(projection) then
        raise exception 'os.%: screen.looks_secret: check the delivery', door using errcode = 'OS001';
      end if;
    end loop;

    -- NUL is opaque. Still validate the encoding on either side of
    -- it for declared text, without exposing decoder diagnostics.
    decoded := null;
    begin
      if not zeroes then
        decoded := pg_catalog.convert_from(file_bytes, 'UTF8');
      elsif declared_text then
        decoded := pg_catalog.convert_from(pg_catalog.decode(
          pg_catalog.replace(pg_catalog.replace(escaped, slash || '000', ' '), literal_slash, slash || slash), 'escape'), 'UTF8');
      end if;
    exception when character_not_in_repertoire or untranslatable_character then
      if declared_text then
        raise exception 'os.%: screen.bad_encoding: invalid text encoding', door using errcode = 'OS001';
      end if;
    end;
    if decoded is not null and decoded <> projection and os.fn_looks_secret(decoded) then
      raise exception 'os.%: screen.looks_secret: check the delivery', door using errcode = 'OS001';
    end if;
    if not declared_text or zeroes or decoded = '' then
      needs_review := true;
      substantive := substantive or pg_catalog.octet_length(file_bytes) > 0;
    else
      count_chars := count_chars + pg_catalog.char_length(decoded);
      if count_chars > 200000 then
        raise exception 'os.%: screen.too_large: too much decoded text', door using errcode = 'OS001';
      end if;
      texts := pg_catalog.array_append(texts, decoded);
    end if;
  end loop;

  -- Use the matcher's own definition of letters and digits, after
  -- bounding the entire decoded input. Opaque files never enter it.
  if not substantive then
    foreach decoded in array texts loop
      if os.fn_screen_form(decoded) <> '' then
        substantive := true;
        exit;
      end if;
    end loop;
  end if;
  needs_review := needs_review or not substantive;
end
$door$;
revoke all on function os.fn_content_files(pg_catalog.uuid, pg_catalog.int4, pg_catalog.bytea[], pg_catalog.text) from public;
comment on function os.fn_content_files(pg_catalog.uuid, pg_catalog.int4, pg_catalog.bytea[], pg_catalog.text) is 'door of doors: verify a whole manifest and return only the readable fields and inspection conditions';

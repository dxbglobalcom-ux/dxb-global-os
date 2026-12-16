-- Only the answer leaves this door. The database locale must never decide
-- which letters end a word or which spaces end a value.
create or replace function os.fn_looks_secret(words pg_catalog.text) returns pg_catalog.bool
  language plpgsql immutable security definer set search_path = pg_catalog, pg_temp
as $door$
declare
  letters constant pg_catalog.text := 'A-Za-zçÇğĞıİöÖşŞüÜ';
  spaces  constant pg_catalog.text := E'\\u0009-\\u000d\\u0020\\u00a0';
  blanks  constant pg_catalog.text := E'\\u0009\\u0020\\u00a0';
  start_word constant pg_catalog.text := '(^|[^' || letters || '0-9_-])';
  start_label constant pg_catalog.text := '(^|[^' || letters || '0-9])';
  between_words constant pg_catalog.text := '[' || blanks || '_-]?';
  assignment constant pg_catalog.text := '[' || letters || ']{0,6}[' || blanks || ']*[:=][' || blanks || ']*';
  value_char constant pg_catalog.text := '[^' || spaces || ']';
  digits pg_catalog.text;
  size_of_run pg_catalog.int4;
  digit pg_catalog.int4;
  total pg_catalog.int4;
begin
  if fn_looks_secret.words is null or fn_looks_secret.words = '' then
    return false;
  end if;

  if fn_looks_secret.words collate pg_catalog."C" ~ '-----BEGIN [A-Z0-9 ]{0,40}PRIVATE KEY' or
     fn_looks_secret.words collate pg_catalog."C" ~ (start_word ||
       '((sk-|sk_live_|sk_test_|rk_live_|ghp_|gho_|ghs_|github_pat_|glpat-|xoxb-|xoxp-|AIza|whsec_)[A-Za-z0-9_-]{16,}|AKIA[A-Z0-9]{16})') or
     fn_looks_secret.words collate pg_catalog."C" ~ (start_word ||
       'eyJ[A-Za-z0-9_-]{8,}[.][A-Za-z0-9_-]{8,}[.][A-Za-z0-9_-]{8,}') then
    return true;
  end if;

  -- A URL may carry a password without a user name. A token label needs a
  -- digit somewhere in the same value, even beyond its first six characters.
  if fn_looks_secret.words collate pg_catalog."C" ~*
       ('[a-z][a-z0-9+.-]*://[^' || spaces || '/:@]*:[^' || spaces || '/@]+@') or
     fn_looks_secret.words collate pg_catalog."C" ~*
       (start_label || '(password|passwd|pwd|parola|[şŞ][iİIı]fre)' || assignment || value_char || '{6,}') or
     fn_looks_secret.words collate pg_catalog."C" ~*
       (start_label || '(secret|api' || between_words || 'key|(access|auth)' || between_words || 'token)' ||
        assignment || '(?=' || value_char || '*[0-9])' || value_char || '{6,}') then
    return true;
  end if;

  -- Consume the entire run before testing it. Keeping a leading plus prevents
  -- a telephone number or a shorter suffix of it from passing as a card.
  for digits in
    select pg_catalog.translate(m.hit[1], E'\t \u00a0-', '')
      from pg_catalog.regexp_matches(fn_looks_secret.words collate pg_catalog."C",
        '[+]?[0-9](?:[' || blanks || '-]?[0-9])*', 'g') m(hit)
  loop
    size_of_run := pg_catalog.char_length(digits);
    continue when size_of_run not between 13 and 19 or digits collate pg_catalog."C" !~ '^[3-6]';

    -- Luhn leaves the rightmost digit alone and doubles every second one.
    total := 0;
    for i in 1 .. size_of_run loop
      digit := pg_catalog.ascii(pg_catalog.substr(digits, i, 1)) - 48;
      if (size_of_run - i) % 2 = 1 then
        digit := digit * 2;
        if digit > 9 then
          digit := digit - 9;
        end if;
      end if;
      total := total + digit;
    end loop;
    if total % 10 = 0 then
      return true;
    end if;
  end loop;
  return false;
end
$door$;
revoke all on function os.fn_looks_secret(pg_catalog.text) from public;
comment on function os.fn_looks_secret(pg_catalog.text) is 'door of doors: flag a possible secret without returning any of the text';

-- Only the answer leaves this door. The database locale must never decide
-- which letters end a word or which spaces end a value.
create or replace function os.fn_looks_secret(words pg_catalog.text) returns pg_catalog.bool
  language plpgsql immutable security definer set search_path = pg_catalog, pg_temp
as $door$
declare
  letters constant pg_catalog.text := E'A-Za-z\\u00e7\\u00c7\\u011f\\u011e\\u0131\\u0130\\u00f6\\u00d6\\u015f\\u015e\\u00fc\\u00dc';
  spaces  constant pg_catalog.text := E'\\u0009-\\u000d\\u0020\\u00a0';
  blanks  constant pg_catalog.text := E'\\u0009\\u0020\\u00a0';
  start_word constant pg_catalog.text := '(^|[^' || letters || '0-9_-])';
  start_label constant pg_catalog.text := '(^|[^' || letters || '0-9])';
  between_words constant pg_catalog.text := '[' || blanks || '_-]?';
  assignment constant pg_catalog.text := '[' || letters || E']{0,6}[\\u0022\\u0027\\u201d\\u2019]?' ||
    '[' || blanks || ']*[:=][' || blanks || ']*';
  -- Under C, spell out the non-ASCII cases of contraseña, пароль and şifre.
  password_label constant pg_catalog.text := '(password|passwd|pwd|passwort|kennwort|' ||
    E'contrase[\\u00f1\\u00d1]a|mot de passe|senha|' ||
    E'[\\u043f\\u041f][\\u0430\\u0410][\\u0440\\u0420][\\u043e\\u041e][\\u043b\\u041b][\\u044c\\u042c]|' ||
    E'كلمة المرور|parola|[\\u015f\\u015e][\\u0069\\u0130\\u0049\\u0131]fre)';
  token_label constant pg_catalog.text := '(secret|(secret|access|api)' || between_words || 'key|(access|auth)' ||
    between_words || 'token)';
  value_char constant pg_catalog.text := '[^' || spaces || ']';
  space_byte constant pg_catalog.int4 := pg_catalog.ascii(' ');
  zero_byte constant pg_catalog.int4 := pg_catalog.ascii('0');
  digit_run pg_catalog.text;
  grouped pg_catalog.bytea;
  digit_count pg_catalog.int4;
  digit pg_catalog.int4;
  total pg_catalog.int4;
begin
  if fn_looks_secret.words is null or fn_looks_secret.words = '' then
    return false;
  end if;

  if fn_looks_secret.words collate pg_catalog."C" ~ '-----BEGIN [A-Z0-9 ]{0,40}PRIVATE KEY' or
     fn_looks_secret.words collate pg_catalog."C" ~ (start_word ||
       '((sk-|sb_secret_|sk_live_|sk_test_|rk_live_|ghp_|gho_|ghs_|github_pat_|glpat-|xoxb-|xoxp-|AIza|whsec_)[A-Za-z0-9_-]{16,}|AKIA[A-Z0-9]{16})') or
     fn_looks_secret.words collate pg_catalog."C" ~ (start_word ||
       'eyJ[A-Za-z0-9_-]{8,}[.][A-Za-z0-9_-]{8,}[.][A-Za-z0-9_-]{8,}') then
    return true;
  end if;

  -- A URL may carry a password without a user name. A token label needs a
  -- digit somewhere in the same value, even beyond its first six characters.
  if fn_looks_secret.words collate pg_catalog."C" ~*
       ('[a-z][a-z0-9+.-]*://[^' || spaces || '/:@]*:[^' || spaces || '/@]+@') or
     fn_looks_secret.words collate pg_catalog."C" ~*
       (start_label || password_label || assignment || value_char || '{6,}') or
     fn_looks_secret.words collate pg_catalog."C" ~*
       (start_label || token_label ||
        assignment || '(?=' || value_char || '*[0-9])' || value_char || '{6,}') then
    return true;
  end if;

  -- A leading plus excludes the whole run, including every group in it.
  for digit_run in
    select m.hit[1]
      from pg_catalog.regexp_matches(fn_looks_secret.words collate pg_catalog."C",
        '[+]?[0-9](?:[' || blanks || '-]?[0-9])*', 'g') m(hit)
  loop
    continue when pg_catalog.left(digit_run, 1) = '+' or pg_catalog.char_length(digit_run) < 13;

    -- One space per group boundary, including the two ends. Byte offsets
    -- cost constant time. Each end looks back at most 19 digits, even when
    -- every digit is a group, and shares one Luhn sum across all starts.
    grouped := pg_catalog.convert_to(' ' || pg_catalog.regexp_replace(digit_run collate pg_catalog."C",
                                      '[^0-9]', ' ', 'g') || ' ', 'UTF8');
    for boundary in 2 .. pg_catalog.octet_length(grouped) - 1 loop
      continue when pg_catalog.get_byte(grouped, boundary) <> space_byte;
      digit_count := 0;
      total := 0;
      for i in reverse boundary - 1 .. 1 loop
        digit := pg_catalog.get_byte(grouped, i) - zero_byte;
        continue when digit < 0;
        digit_count := digit_count + 1;
        if digit_count % 2 = 0 then
          total := total + digit * 2 - case when digit >= 5 then 9 else 0 end;
        else
          total := total + digit;
        end if;
        if digit_count >= 13 and (digit between 2 and 6 or digit = 9) and
           total % 10 = 0 and pg_catalog.get_byte(grouped, i - 1) = space_byte then
          return true;
        end if;
        exit when digit_count = 19;
      end loop;
    end loop;
  end loop;
  return false;
end
$door$;
revoke all on function os.fn_looks_secret(pg_catalog.text) from public;
comment on function os.fn_looks_secret(pg_catalog.text) is 'door of doors: flag a possible secret without returning any of the text';

-- Unicode 15.1. The first ranges are Default_Ignorable_Code_Point and U+2800.
-- The second are non-Alphabetic Mn and Me, plus the Hebrew and Arabic marks
-- and U+0640. Use C for these literal ranges and pg_c_utf8 for letters.
create or replace function os.fn_screen_form(words pg_catalog.text) returns pg_catalog.text
  language plpgsql immutable security definer set search_path = pg_catalog, pg_temp
as $door$
declare
  invisible constant pg_catalog.text :=
    E'[\\u00ad\\u034f\\u061c\\u115f-\\u1160\\u17b4-\\u17b5\\u180b-\\u180f\\u200b-\\u200f\\u202a-\\u202e' ||
    E'\\u2060-\\u206f\\u2800\\u3164\\ufe00-\\ufe0f\\ufeff\\uffa0\\ufff0-\\ufff8\\U0001bca0-\\U0001bca3' ||
    E'\\U0001d173-\\U0001d17a\\U000e0000-\\U000e0fff]';
  marks constant pg_catalog.text :=
    E'[\\u0300-\\u0344\\u0346-\\u036f\\u0483-\\u0489\\u0591-\\u05bd\\u05bf\\u05c1-\\u05c2\\u05c4-\\u05c5' ||
    E'\\u05c7\\u0640\\u064b-\\u065f\\u0670\\u06df-\\u06e0\\u06ea-\\u06ec\\u0740-\\u074a\\u07eb-\\u07f3' ||
    E'\\u07fd\\u0818-\\u0819\\u082d\\u0859-\\u085b\\u0898-\\u089f\\u08ca-\\u08d3\\u08e0-\\u08e1\\u08ea-\\u08ef' ||
    E'\\u093c\\u094d\\u0951-\\u0954\\u09bc\\u09cd\\u09fe\\u0a3c\\u0a4d\\u0abc\\u0acd\\u0afd-\\u0aff\\u0b3c' ||
    E'\\u0b4d\\u0b55\\u0bcd\\u0c3c\\u0c4d\\u0cbc\\u0ccd\\u0d3b-\\u0d3c\\u0d4d\\u0dca\\u0e47-\\u0e4c\\u0e4e' ||
    E'\\u0eba\\u0ec8-\\u0ecc\\u0ece\\u0f18-\\u0f19\\u0f35\\u0f37\\u0f39\\u0f84\\u0f86-\\u0f87\\u0fc6\\u1037' ||
    E'\\u1039-\\u103a\\u135d-\\u135f\\u1714\\u17b4-\\u17b5\\u17c9-\\u17d3\\u17dd\\u180b-\\u180d\\u180f' ||
    E'\\u1939-\\u193b\\u1a60\\u1a75-\\u1a7c\\u1a7f\\u1ab0-\\u1abe\\u1ac1-\\u1acb\\u1b34\\u1b6b-\\u1b73' ||
    E'\\u1bab\\u1be6\\u1c37\\u1cd0-\\u1cd2\\u1cd4-\\u1ce0\\u1ce2-\\u1ce8\\u1ced\\u1cf4\\u1cf8-\\u1cf9\\u1dc0-\\u1de6' ||
    E'\\u1df5-\\u1dff\\u20d0-\\u20f0\\u2cef-\\u2cf1\\u2d7f\\u302a-\\u302d\\u3099-\\u309a\\ua66f-\\ua672' ||
    E'\\ua67c-\\ua67d\\ua6f0-\\ua6f1\\ua806\\ua82c\\ua8c4\\ua8e0-\\ua8f1\\ua92b-\\ua92d\\ua9b3\\uaabf\\uaac1' ||
    E'\\uaaf6\\uabed\\ufe00-\\ufe0f\\ufe20-\\ufe2f\\U000101fd\\U000102e0\\U00010a38-\\U00010a3a\\U00010a3f' ||
    E'\\U00010ae5-\\U00010ae6\\U00010efd-\\U00010eff\\U00010f46-\\U00010f50\\U00010f82-\\U00010f85\\U00011046' ||
    E'\\U00011070\\U0001107f\\U000110b9-\\U000110ba\\U00011133-\\U00011134\\U00011173\\U000111c9-\\U000111cc' ||
    E'\\U00011236\\U000112e9-\\U000112ea\\U0001133b-\\U0001133c\\U00011366-\\U0001136c\\U00011370-\\U00011374' ||
    E'\\U00011442\\U00011446\\U0001145e\\U000114c2-\\U000114c3\\U000115bf-\\U000115c0\\U0001163f\\U000116b7' ||
    E'\\U0001172b\\U00011839-\\U0001183a\\U0001193e\\U00011943\\U000119e0\\U00011a33-\\U00011a34\\U00011a47' ||
    E'\\U00011a98-\\U00011a99\\U00011c3f\\U00011d42\\U00011d44-\\U00011d45\\U00011d97\\U00011f42\\U00013440' ||
    E'\\U00013447-\\U00013455\\U00016af0-\\U00016af4\\U00016b30-\\U00016b36\\U00016fe4\\U0001bc9d\\U0001cf00-\\U0001cf2d' ||
    E'\\U0001cf30-\\U0001cf46\\U0001d167-\\U0001d169\\U0001d17b-\\U0001d182\\U0001d185-\\U0001d18b\\U0001d1aa-\\U0001d1ad' ||
    E'\\U0001d242-\\U0001d244\\U0001da00-\\U0001da36\\U0001da3b-\\U0001da6c\\U0001da75\\U0001da84\\U0001da9b-\\U0001da9f' ||
    E'\\U0001daa1-\\U0001daaf\\U0001e130-\\U0001e136\\U0001e2ae\\U0001e2ec-\\U0001e2ef\\U0001e4ec-\\U0001e4ef' ||
    E'\\U0001e8d0-\\U0001e8d6\\U0001e944-\\U0001e946\\U0001e948-\\U0001e94a\\U000e0100-\\U000e01ef]';
  folded pg_catalog.text;
begin
  if words is null then
    return '';
  end if;
  -- Remove invisible characters before composition so a mark can meet its letter.
  folded := pg_catalog.normalize(pg_catalog.regexp_replace(words collate pg_catalog."C", invisible, '', 'g'), 'NFKC');
  -- Keep capital I through lower. An original U+0001 is a separator,
  -- so move it to a space in the same pass that sets the letter aside.
  folded := pg_catalog.translate(folded, E'\u0001I', E' \u0001');
  folded := pg_catalog.translate(pg_catalog.lower(folded collate pg_catalog.pg_c_utf8), E'\u0001ς', 'Iσ');
  -- Some capitals compose only after lowering, as with J and a caron.
  folded := pg_catalog.normalize(folded, 'NFKC');
  folded := pg_catalog.regexp_replace(folded collate pg_catalog."C", marks, '', 'g');
  folded := pg_catalog.btrim(pg_catalog.regexp_replace(
    pg_catalog.replace(folded, 'ʼ', ' ') collate pg_catalog.pg_c_utf8, '[^[:alnum:]]+', ' ', 'g'));
  return case when folded = '' then '' else ' ' || folded || ' ' end;
end
$door$;
revoke all on function os.fn_screen_form(pg_catalog.text) from public;
comment on function os.fn_screen_form(pg_catalog.text) is 'door of doors: give words and phrases the same form for screening';

\pset format aligned
with chars(name, c) as (values ('tab', E'\t'), ('LF', E'\n'), ('CR', E'\r'), ('U+00A0', U&'\00A0'), ('U+200B', U&'\200B'),
  ('U+2028', U&'\2028'), ('U+0085', U&'\0085'), ('U+FEFF', U&'\FEFF'), ('U+3000', U&'\3000'), ('Turkish', 'ĞÜŞİÖÇğüşıöç')),
colls(coll) as (values ('default'), ('C'), ('en_US.utf8'), ('C.utf8'), ('pg_c_utf8'), ('tr-TR-x-icu')),
t as (select name, c, 'a' || c || 'b' as mid, 'a' || c as tail from chars)
select coll, name,
  case coll when 'default' then mid ~ '[[:cntrl:]]' when 'C' then mid collate "C" ~ '[[:cntrl:]]' when 'en_US.utf8' then mid collate "en_US.utf8" ~ '[[:cntrl:]]'
    when 'C.utf8' then mid collate "C.utf8" ~ '[[:cntrl:]]' when 'pg_c_utf8' then mid collate "pg_c_utf8" ~ '[[:cntrl:]]' else mid collate "tr-TR-x-icu" ~ '[[:cntrl:]]' end as cntrl_mid,
  case coll when 'default' then mid ~ '\s' when 'C' then mid collate "C" ~ '\s' when 'en_US.utf8' then mid collate "en_US.utf8" ~ '\s'
    when 'C.utf8' then mid collate "C.utf8" ~ '\s' when 'pg_c_utf8' then mid collate "pg_c_utf8" ~ '\s' else mid collate "tr-TR-x-icu" ~ '\s' end as s_mid,
  case coll when 'default' then tail ~ '[[:space:]]$' when 'C' then tail collate "C" ~ '[[:space:]]$' when 'en_US.utf8' then tail collate "en_US.utf8" ~ '[[:space:]]$'
    when 'C.utf8' then tail collate "C.utf8" ~ '[[:space:]]$' when 'pg_c_utf8' then tail collate "pg_c_utf8" ~ '[[:space:]]$' else tail collate "tr-TR-x-icu" ~ '[[:space:]]$' end as space_at_end,
  btrim(tail) <> tail as btrim_cuts_end
from t cross join colls order by coll, name;

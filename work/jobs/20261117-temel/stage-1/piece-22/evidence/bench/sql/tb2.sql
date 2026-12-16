with chars(name, c) as (values ('space',' '), ('tab', E'\t'), ('LF', E'\n'), ('CR', E'\r'), ('U+00A0', U&'\00A0'), ('U+200B', U&'\200B'),
  ('U+2028', U&'\2028'), ('U+2029', U&'\2029'), ('U+0085', U&'\0085'), ('U+FEFF', U&'\FEFF'), ('U+3000', U&'\3000'), ('U+1680', U&'\1680'), ('Turkish', 'ĞÜŞİÖÇğüşıöç'), ('Turkish-I', 'İı')),
t as (select name, 'a' || c || 'b' as mid, c || 'a' as head, 'a' || c as tail from chars)
select name,
  -- explicit control: Cc plus the two Unicode line breaks
  (mid ~ '[\u0001-\u001f\u007f-\u009f  ]') as ctl_default,
  (mid collate "C" ~ '[\u0001-\u001f\u007f-\u009f  ]') as ctl_C,
  (mid collate "en_US.utf8" ~ '[\u0001-\u001f\u007f-\u009f  ]') as ctl_libc,
  (mid collate "pg_c_utf8" ~ '[\u0001-\u001f\u007f-\u009f  ]') as ctl_builtin,
  -- explicit white space (Unicode White_Space) at either end
  (head ~ '^[\u0009-\u000d \u0085   -     　]' and tail ~ '[\u0009-\u000d \u0085   -     　]$') as ws_default,
  (head collate "C" ~ '^[\u0009-\u000d \u0085   -     　]' and tail collate "C" ~ '[\u0009-\u000d \u0085   -     　]$') as ws_C,
  (head collate "en_US.utf8" ~ '^[\u0009-\u000d \u0085   -     　]' and tail collate "en_US.utf8" ~ '[\u0009-\u000d \u0085   -     　]$') as ws_libc,
  (head collate "tr-TR-x-icu" ~ '^[\u0009-\u000d \u0085   -     　]' and tail collate "tr-TR-x-icu" ~ '[\u0009-\u000d \u0085   -     　]$') as ws_tr,
  btrim(tail) <> tail as btrim_end, btrim(head) <> head as btrim_head,
  char_length(mid) as chars, octet_length(mid) as bytes
from t order by name;
select 'a' || U&'\200B' as zwsp_only_headline_len, char_length(U&'\200B') as len_of_invisible, (U&'\200B' ~ '[[:cntrl:]]') as cntrl, (U&'\200B' ~ '^\s|\s$') as edge_space, (U&'\200B' ~ '[^[:space:]]') as body_not_blank;

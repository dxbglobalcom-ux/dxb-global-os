-- His principal orders writes across keys, so a single number can describe
-- the whole reading. Compare a retry with the original letters in list order.
create or replace function os.ruling_write(key pg_catalog.text, base pg_catalog.int4, covers pg_catalog.text,
  reach pg_catalog.text, withdraws pg_catalog.bool, phrases pg_catalog.text[], matches pg_catalog.text[],
  effects pg_catalog.text[]) returns pg_catalog.int4
  language plpgsql security definer set search_path = pg_catalog, pg_temp
as $door$
declare
  controls constant pg_catalog.text := E'[\\u0001-\\u001f\\u007f-\\u009f\\u2028\\u2029\\U000e0000-\\U000e007f]';
  edges    constant pg_catalog.text := E'[\\u0020\\u00a0\\u00ad\\u061c\\u1680\\u180e\\u2000-\\u200f\\u202a-\\u202f\\u205f-\\u206f\\u3000\\ufeff]';
  acting pg_catalog.uuid;
  forms pg_catalog.text[] := '{}';
  phrase_text pg_catalog.text;
  latest os.rulings;
  made pg_catalog.uuid;
begin
  select case when os.fn_is_ceo() then os.fn_actor() end into acting;
  if acting is null then
    raise exception 'os.ruling_write: only the CEO may write a ruling' using errcode = 'insufficient_privilege';
  end if;
  if ruling_write.key is null or pg_catalog.char_length(ruling_write.key) not between 1 and 64 or
     ruling_write.key collate pg_catalog."C" !~ '^[a-z0-9]+(-[a-z0-9]+)*$' or
     ruling_write.base is null or ruling_write.base not between 0 and 2147483646 or
     ruling_write.withdraws is null or (ruling_write.withdraws and ruling_write.base = 0) or
     (ruling_write.covers is null) <> ruling_write.withdraws or (ruling_write.reach is null) <> ruling_write.withdraws or
     ruling_write.reach not in ('all', 'own', 'client') or pg_catalog.char_length(ruling_write.covers) > 2000 or
     ruling_write.covers collate pg_catalog."C" ~ E'[\\U000e0000-\\U000e007f]' or
     ruling_write.covers collate pg_catalog."C" !~ E'[^\\u0001-\\u001f\\u007f-\\u009f\\u2028\\u2029\\u0020\\u00a0\\u00ad\\u061c\\u1680\\u180e\\u2000-\\u200f\\u202a-\\u202f\\u205f-\\u206f\\u3000\\ufeff]' then
    raise exception 'os.ruling_write: give a key and base, with words and reach unless withdrawing'
      using errcode = 'invalid_parameter_value';
  end if;
  if pg_catalog.num_nonnulls(phrases, matches, effects) > 0 then
    if ruling_write.withdraws or phrases is null or pg_catalog.cardinality(phrases) not between 1 and 1000 or
       pg_catalog.array_ndims(phrases) <> 1 or pg_catalog.array_lower(phrases, 1) <> 1 or
       pg_catalog.array_dims(matches) is distinct from pg_catalog.array_dims(phrases) or
       pg_catalog.array_dims(effects) is distinct from pg_catalog.array_dims(phrases) then
      raise exception 'os.ruling_write: give three matching lists of one to a thousand terms or none'
        using errcode = 'invalid_parameter_value';
    end if;
    for i in 1 .. pg_catalog.cardinality(phrases) loop
      phrase_text := phrases[i];
      if phrase_text is null or pg_catalog.char_length(phrase_text) not between 1 and 100 or
         phrase_text collate pg_catalog."C" ~ controls or
         (pg_catalog.left(phrase_text, 1) || pg_catalog.right(phrase_text, 1)) collate pg_catalog."C" ~ edges or
         matches[i] is null or matches[i] not in ('word', 'start', 'anywhere') or
         effects[i] is null or effects[i] not in ('ask', 'refuse', 'clear') then
        raise exception 'os.ruling_write: give each term a single line, match and effect'
          using errcode = 'invalid_parameter_value';
      end if;
      forms[i] := os.fn_screen_form(phrase_text);
    end loop;
    if '' = any(forms) or exists (
      select 1 from pg_catalog.generate_subscripts(forms, 1) n(i)
       group by forms[n.i], matches[n.i] having pg_catalog.count(*) > 1
    ) then
      raise exception 'os.ruling_write: each form must contain letters or digits and occur once per match'
        using errcode = 'invalid_parameter_value';
    end if;
  end if;
  if pg_catalog.current_setting('transaction_isolation') <> 'read committed' then
    raise exception 'os.ruling_write: law.read_committed: use a read committed transaction' using errcode = 'OS001';
  end if;
  if os.fn_looks_secret(ruling_write.covers) or exists (
    select 1 from pg_catalog.unnest(ruling_write.phrases) as t(p) where os.fn_looks_secret(t.p)
  ) then
    raise exception 'os.ruling_write: ruling.looks_secret: change the words or terms' using errcode = 'OS001';
  end if;

  -- Test the clear as a text in its own right. As in fn_screen, only
  -- letters, digits and spaces enter the pattern from a form.
  if 'clear' = any(effects) and exists (
    with clear_forms as materialized (
      select forms[c.i] as spelling, pg_catalog.translate(forms[c.i], 'Iı', 'ii') as folded
        from pg_catalog.generate_subscripts(forms, 1) c(i) where effects[c.i] = 'clear'
    ), needles as (
      select case matches[h.i] when 'word' then forms[h.i] when 'start' then pg_catalog.rtrim(forms[h.i])
                 else pg_catalog.btrim(forms[h.i]) end as needle
        from pg_catalog.generate_subscripts(forms, 1) h(i) where effects[h.i] <> 'clear'
    ), patterns as materialized (
      select pg_catalog.translate(n.needle, 'Iı', 'ii') as folded,
             pg_catalog.replace(pg_catalog.replace(pg_catalog.replace(pg_catalog.replace(
              n.needle, 'I', '#'), 'i', '[iI]'), 'ı', '[ıI]'), '#', '[Iiı]') as letters from needles n
    )
    select 1 from clear_forms c
     where not exists (
       select 1 from patterns p where pg_catalog.strpos(c.folded, p.folded) > 0
         and c.spelling collate pg_catalog."C" ~ p.letters
     )
  ) then
    raise exception 'os.ruling_write: ruling.clears_nothing: each clear must contain a term of this ruling'
      using errcode = 'OS001';
  end if;

  if 'clear' = any(effects) and exists (
    select 1 from pg_catalog.generate_subscripts(forms, 1) n(i)
     group by forms[n.i]
    having pg_catalog.bool_or(effects[n.i] = 'clear')
       and pg_catalog.bool_or(effects[n.i] <> 'clear' and matches[n.i] = 'word')
  ) then
    raise exception 'os.ruling_write: ruling.clears_whole: a clear would silence a whole word everywhere'
      using errcode = 'OS001';
  end if;

  perform p.id from os.principals p where p.id = acting for no key update;
  -- The sign-in could have changed while we waited. Take a fresh snapshot.
  perform 1 where os.fn_is_ceo() and os.fn_actor() = acting;
  if not found then
    raise exception 'os.ruling_write: the same CEO must still be signed in' using errcode = 'insufficient_privilege';
  end if;
  select r.* into latest from os.rulings r where r.key = ruling_write.key order by r.version desc limit 1;
  if latest.version = ruling_write.base + 1 and latest.withdraws = ruling_write.withdraws and
     latest.covers is not distinct from ruling_write.covers and latest.reach is not distinct from ruling_write.reach and (
       select pg_catalog.array_agg(t.phrase order by t.number) is not distinct from phrases and
              pg_catalog.array_agg(t.match order by t.number) is not distinct from matches and
              pg_catalog.array_agg(t.effect order by t.number) is not distinct from effects
         from os.ruling_terms t where t.ruling_id = latest.id
     ) then
    return latest.version;
  end if;
  if coalesce(latest.version, 0) <> ruling_write.base or (latest.withdraws and ruling_write.withdraws) then
    raise exception 'os.ruling_write: ruling.moved_on: check the latest version before writing' using errcode = 'OS001';
  end if;

  made := pg_catalog.gen_random_uuid();
  insert into os.rulings (id, key, base, version, withdraws, covers, reach, written_by, written_at)
  values (made, ruling_write.key, ruling_write.base, ruling_write.base + 1, ruling_write.withdraws,
          ruling_write.covers, ruling_write.reach, acting, pg_catalog.clock_timestamp());
  insert into os.ruling_terms (ruling_id, number, phrase, match, effect)
  select made, n.i, phrases[n.i], matches[n.i], effects[n.i] from pg_catalog.generate_subscripts(phrases, 1) n(i);
  perform os.fn_event('ruling.written', acting, null, null, null, null, null,
                      pg_catalog.jsonb_build_object('ruling', made), false);
  return ruling_write.base + 1;
end
$door$;
revoke all on function os.ruling_write(pg_catalog.text, pg_catalog.int4, pg_catalog.text, pg_catalog.text, pg_catalog.bool, pg_catalog.text[], pg_catalog.text[], pg_catalog.text[]) from public;
grant execute on function os.ruling_write(pg_catalog.text, pg_catalog.int4, pg_catalog.text, pg_catalog.text, pg_catalog.bool, pg_catalog.text[], pg_catalog.text[], pg_catalog.text[]) to authenticated;
comment on function os.ruling_write(pg_catalog.text, pg_catalog.int4, pg_catalog.text, pg_catalog.text, pg_catalog.bool, pg_catalog.text[], pg_catalog.text[], pg_catalog.text[]) is 'door: sign a version and its terms or return the version already signed';

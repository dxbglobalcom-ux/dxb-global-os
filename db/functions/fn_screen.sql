-- A single snapshot includes the last number even when that version withdrew
-- a ruling or spoke only about other work. Keep the long texts out of the
-- joins. Only a text number and two positions travel with a hit.
create or replace function os.fn_screen(words pg_catalog.text[], own pg_catalog.bool) returns table (
  answer pg_catalog.text, ruling_at pg_catalog.int8, rulings pg_catalog.uuid[], terms pg_catalog.int4[])
  language plpgsql stable security definer set search_path = pg_catalog, pg_temp
as $door$
declare
  original pg_catalog.text;
  form     pg_catalog.text;
  forms    pg_catalog.text[] := '{}';
  folded   pg_catalog.text[] := '{}';
  sizes    pg_catalog.int4[] := '{}';
begin
  if fn_screen.own is null or pg_catalog.array_ndims(words) is distinct from 1 or
     pg_catalog.cardinality(words) = 0 or exists (select 1 from pg_catalog.unnest(words) w(t) where w.t is null) then
    raise exception 'os.fn_screen: give a list of texts and say whose work it is' using errcode = 'invalid_parameter_value';
  end if;
  foreach original in array words loop
    form := os.fn_screen_form(original);
    forms := pg_catalog.array_append(forms, form);
    folded := pg_catalog.array_append(folded, pg_catalog.translate(form, 'Iı', 'ii'));
    sizes := pg_catalog.array_append(sizes, pg_catalog.char_length(form));
  end loop;

  return query
    with live as materialized (
      select r.id, r.key from os.fn_rulings_in_force() r
       where r.reach in ('all', case when fn_screen.own then 'own' else 'client' end)
    ), phrases as materialized (
      select t.ruling_id, t.number, t.match, t.effect, os.fn_screen_form(t.phrase) as spelling
        from live l join os.ruling_terms t on t.ruling_id = l.id
    ), needles as materialized (
      select p.ruling_id, p.number, p.match, p.effect,
             case p.match when 'word' then p.spelling when 'start' then pg_catalog.rtrim(p.spelling)
                 else pg_catalog.btrim(p.spelling) end as needle
        from phrases p where p.spelling <> ''
    ), candidates as materialized (
      -- A folded miss is final. A hit still has to distinguish the two
      -- small letters. No punctuation survives the form, so the pattern
      -- has no operators or placeholders supplied by a phrase.
      select n.ruling_id, n.number, n.match, n.effect, w.idx,
             pg_catalog.char_length(n.needle) as width,
             pg_catalog.replace(pg_catalog.replace(pg_catalog.replace(pg_catalog.replace(
              n.needle, 'I', '#'), 'i', '[iI]'), 'ı', '[ıI]'), '#', '[Iiı]') as letters
        from needles n cross join pg_catalog.generate_subscripts(forms, 1) w(idx)
       where pg_catalog.strpos(folded[w.idx], pg_catalog.translate(n.needle, 'Iı', 'ii')) > 0
    ), hits as materialized (
      select c.* from candidates c where c.effect <> 'clear' and forms[c.idx] collate pg_catalog."C" ~ c.letters
    ), clears as materialized (
      select c.* from candidates c where c.effect = 'clear' and exists (
        select 1 from hits h where h.ruling_id = c.ruling_id and h.idx = c.idx
      )
    ), wanted as (
      -- A hit with no possible clear needs no positions, however often
      -- the same letter occurs in a long text.
      select h.* from hits h where exists (
        select 1 from clears c where c.ruling_id = h.ruling_id and c.idx = h.idx
      )
      union all
      select c.* from clears c
    ), places as (
      -- Split immediately before each match, consuming no letter or shared
      -- blank. The extra leading character makes even the first split
      -- interior and makes the sum the one-based start in the original.
      select w.ruling_id, w.number, w.effect, w.idx,
             p.at_letter + case when w.match = 'anywhere' then 0 else 1 end as first_letter,
             case w.match
               when 'word' then p.at_letter + w.width - 2
               when 'anywhere' then p.at_letter + w.width - 1
               else p.at_letter + w.width - 2 +
                    pg_catalog.strpos(pg_catalog.substr(forms[w.idx], p.at_letter + w.width), ' ')
             end as last_letter
        from wanted w cross join lateral (
          select pg_catalog.sum(g.width) over (order by g.n)::pg_catalog.int4 as at_letter
            from (
              select x.n, pg_catalog.char_length(x.piece) as width
                from pg_catalog.regexp_split_to_table(('!' || forms[w.idx]) collate pg_catalog."C",
                  '(?=' || w.letters || ')') with ordinality x(piece, n)
              offset 0
            ) g
        ) p
       where p.at_letter <= sizes[w.idx]
    ), covered as (
      -- The furthest end belongs to one clear beginning at or before
      -- this hit. Include ties. Two shorter covers cannot add together.
      select p.*, pg_catalog.max(p.last_letter) filter (where p.effect = 'clear') over
        (partition by p.ruling_id, p.idx order by p.first_letter range unbounded preceding) as through_letter
        from places p
    ), unsilenced as (
      select h.ruling_id, h.effect, h.number from hits h where not exists (
        select 1 from clears c where c.ruling_id = h.ruling_id and c.idx = h.idx
      )
      union all
      select c.ruling_id, c.effect, c.number from covered c
       where c.effect <> 'clear' and c.last_letter > coalesce(c.through_letter, 0)
    ), heard as (
      select c.ruling_id, c.effect, pg_catalog.min(c.number) as term from unsilenced c
       group by c.ruling_id, c.effect
    ), winners as (
      select h.ruling_id, h.term, h.effect, l.key from heard h join live l on l.id = h.ruling_id
       where h.effect = 'refuse' or not exists (select 1 from heard x where x.effect = 'refuse')
    )
    select case pg_catalog.max(v.effect) when 'refuse' then 'refused' when 'ask' then 'asked'
                else case when exists (select 1 from live) then 'passed' else 'none' end end,
           (select pg_catalog.max(r.number) from os.rulings r),
           coalesce(pg_catalog.array_agg(v.ruling_id order by v.key collate pg_catalog."C"), '{}'::pg_catalog.uuid[]),
           coalesce(pg_catalog.array_agg(v.term order by v.key collate pg_catalog."C"), '{}'::pg_catalog.int4[])
      from winners v;
end
$door$;
revoke all on function os.fn_screen(pg_catalog.text[], pg_catalog.bool) from public;
comment on function os.fn_screen(pg_catalog.text[], pg_catalog.bool) is 'door of doors: screen separate texts and name only the winning versions and term numbers';

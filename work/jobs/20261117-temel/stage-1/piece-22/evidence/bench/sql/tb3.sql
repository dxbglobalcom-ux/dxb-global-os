with g as (
  select k as kind, p as part_id, r as run_id, f as from_part_id, rp as replaces, cl as closes, b as body, 3 as number
  from unnest(array['brief','plan','decision','spec','result','handover','note','open_item']) k,
       unnest(array[null,'A','B']) p, unnest(array[null,'R']) r, unnest(array[null,'A','B']) f,
       unnest(array[null,1,5]::int[]) rp, unnest(array[true,false]) cl, unnest(array[null,'',' ','x']) b),
e as (select *,
  (replaces < number) as n_older, (replaces is null or replaces < number) as s_older,
  ((run_id is null) = (from_part_id is null) and (run_id is not null or kind in ('brief','spec')) and (kind not in ('result','handover') or from_part_id = part_id) and (kind <> 'note' or from_part_id <> part_id)) as n_run,
  ((run_id is null) = (from_part_id is null) and (run_id is not null or kind in ('brief','spec')) and (kind not in ('result','handover') or from_part_id is not distinct from part_id) and (kind <> 'note' or from_part_id is distinct from part_id)) as s_run,
  (body ~ '[^[:space:]]' and (kind not in ('brief','plan','spec') or body is not null)) as n_body,
  ((body is null or body ~ '[^[:space:]]') and (kind not in ('brief','plan','spec') or body is not null)) as s_body,
  (not closes or (kind in ('decision','note','open_item') and replaces is not null)) as n_closes,
  ((part_id is not null) = (kind in ('spec','result','handover','note'))) as n_part
 from g)
select 'older' as chk, count(*) filter (where n_older is null) as natural_unknown, count(*) filter (where n_older is null and not s_older) as unknown_hides_a_refusal, count(*) filter (where s_older is null) as safe_unknown from e
union all select 'run', count(*) filter (where n_run is null), count(*) filter (where n_run is null and not s_run), count(*) filter (where s_run is null) from e
union all select 'run, unknown rows also refused by part_check', count(*) filter (where n_run is null and not s_run and not n_part), null, null from e
union all select 'body', count(*) filter (where n_body is null), count(*) filter (where n_body is null and not s_body), count(*) filter (where s_body is null) from e
union all select 'closes', count(*) filter (where n_closes is null), null, null from e
union all select 'part', count(*) filter (where n_part is null), null, null from e;
-- the inputs' words and the reads' shape
with g as (select pl as place, w as why from unnest(array[null,'','x',' x']) pl, unnest(array['','y']) w)
select 'inputs words' as chk, count(*) filter (where (char_length(place) between 1 and 200 and char_length(why) between 1 and 300) is null) as natural_unknown,
  count(*) filter (where (char_length(place) between 1 and 200 and char_length(why) between 1 and 300) is null and not ((place is null or char_length(place) between 1 and 200) and char_length(why) between 1 and 300)) as unknown_hides_a_refusal from g;
with g as (select w as what, en as entry, s as section, b as budget, l as left_out from unnest(array['slice','headlines','entry']) w, unnest(array[null,-1,1]) en, unnest(array[null,'all']) s, unnest(array[null,-1,24000]) b, unnest(array[null,-1,0]) l)
select 'reads shape' as chk,
  count(*) filter (where ((entry is not null) = (what='entry') and (section is not null) = (what='headlines') and (budget is not null) = (what='slice') and (left_out is not null) = (what='slice') and budget >= 0 and left_out >= 0 and entry >= 1) is null) as natural_unknown,
  count(*) filter (where ((entry is not null) = (what='entry') and (section is not null) = (what='headlines') and (budget is not null) = (what='slice') and (left_out is not null) = (what='slice') and budget >= 0 and left_out >= 0 and entry >= 1) is null
     and not ((entry is not null) = (what='entry') and (section is not null) = (what='headlines') and (budget is not null) = (what='slice') and (left_out is not null) = (what='slice') and coalesce(budget,0) >= 0 and coalesce(left_out,0) >= 0 and coalesce(entry,1) >= 1)) as unknown_hides_a_refusal
from g;

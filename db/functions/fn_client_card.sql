-- Count every live name, but fetch words only for the front. Keep the
-- proposal id from that same reading even if a new version is accepted.
create or replace function os.fn_client_card(company pg_catalog.uuid, client pg_catalog.uuid)
  returns table (headline pg_catalog.text, body pg_catalog.text)
  language plpgsql stable security definer set search_path = pg_catalog, pg_temp
as $door$
declare
  item         pg_catalog.record;
  total        pg_catalog.int8 := 0;
  omitted      pg_catalog.int8;
  front        pg_catalog.json[] := '{}';
  full_front   pg_catalog.json[] := '{}';
  names        pg_catalog.json[] := '{}';
  candidate    pg_catalog.text;
  saved        pg_catalog.json;
begin
  if fn_client_card.company is null or fn_client_card.client is null then
    raise exception 'os.fn_client_card: name a company and its client' using errcode = 'invalid_parameter_value';
  end if;

  -- Give each list its own positions before joining the words. Neither
  -- the order of the join nor the database locale decides their places.
  for item in
    with live as (
      select f.proposal, f.kind, f.key, f.version, f.front, pg_catalog.count(*) over () as tally,
             pg_catalog.row_number() over (partition by f.front order by
               case f.kind when 'client-identity' then 1 when 'client-brand' then 2
                           when 'client-language' then 3 when 'client-likes' then 4
                           when 'client-dislikes' then 5 end,
               f.kind collate pg_catalog."C", f.key collate pg_catalog."C")::pg_catalog.int4 as pos
        from os.fn_memory_in_force(fn_client_card.company, fn_client_card.client, null, null) f
    )
    select v.*, p.origin, p.headline, p.body
      from live v left join os.memory_proposals p on p.id = v.proposal and v.front
     where v.front or v.pos <= 50
  loop
    total := item.tally;
    if item.front then
      front[item.pos] := pg_catalog.json_build_object('kind', item.kind, 'version', item.version,
        'origin', item.origin, 'headline', item.headline, 'body', null, 'whole', item.body is null);
      full_front[item.pos] := pg_catalog.json_build_object('kind', item.kind, 'version', item.version,
        'origin', item.origin, 'headline', item.headline, 'body', item.body, 'whole', true);
    else
      names[item.pos] := pg_catalog.json_build_object('kind', item.kind, 'key', item.key, 'version', item.version);
    end if;
  end loop;

  fn_client_card.headline := 'Kept of this client: ' || total::pg_catalog.text;
  if total > 0 then
    -- Reserve every front heading before fitting bodies. Escaping a single
    -- character can cost six, so measure the very text we would hand over.
    omitted := total - pg_catalog.cardinality(front);
    fn_client_card.body := pg_catalog.json_build_object('front', front, 'names', array[]::pg_catalog.json[],
                                                        'more', omitted)::pg_catalog.text;
    for i in 1 .. pg_catalog.cardinality(front) loop
      saved := front[i];
      front[i] := full_front[i];
      candidate := pg_catalog.json_build_object('front', front, 'names', array[]::pg_catalog.json[],
                                                'more', omitted)::pg_catalog.text;
      if pg_catalog.char_length(candidate) <= 8000 then
        fn_client_card.body := candidate;
      else
        front[i] := saved;
      end if;
    end loop;
    for i in 1 .. pg_catalog.cardinality(names) loop
      candidate := pg_catalog.json_build_object('front', front, 'names', names[1:i], 'more', omitted - i)::pg_catalog.text;
      exit when pg_catalog.char_length(candidate) > 8000;
      fn_client_card.body := candidate;
    end loop;
  end if;
  return next;
end
$door$;
revoke all on function os.fn_client_card(pg_catalog.uuid, pg_catalog.uuid) from public;
comment on function os.fn_client_card(pg_catalog.uuid, pg_catalog.uuid) is 'door of doors: copy the client front and as many names as fit at birth';

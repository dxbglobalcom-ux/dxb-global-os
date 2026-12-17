-- Under the message lock his refusal stands across all versions.
-- Only the latest judgement of this subject can carry an allowance.
-- Plan for this source so the message index sees equality or IS NULL
-- even after repeated calls on the same connection.
create or replace function os.fn_order_screened(actor pg_catalog.uuid, run pg_catalog.uuid, came_through pg_catalog.text,
  source pg_catalog.uuid, source_key pg_catalog.text, company pg_catalog.uuid, client pg_catalog.uuid,
  message pg_catalog.text, words pg_catalog.text, headline pg_catalog.text, output pg_catalog.text,
  done pg_catalog.text, measure pg_catalog.text, budget pg_catalog.text, assumptions pg_catalog.text[])
  returns table (answer pg_catalog.text, ruling_at pg_catalog.int8, digest pg_catalog.text, follows pg_catalog.uuid,
                 rulings pg_catalog.uuid[], terms pg_catalog.int4[])
  language plpgsql security definer set search_path = pg_catalog, pg_temp
  set plan_cache_mode = force_custom_plan
as $door$
declare
  previous pg_catalog.record;
  versions pg_catalog.uuid[];
  numbers pg_catalog.int4[];
begin
  select s.answer, s.ruling_at, s.rulings, s.terms
    into strict fn_order_screened.answer, fn_order_screened.ruling_at, fn_order_screened.rulings, fn_order_screened.terms
    from os.fn_screen(pg_catalog.array_remove(array[words, headline, output, done, measure, budget], null)
                      || assumptions, client is null) s;
  if fn_order_screened.answer = 'none' then
    raise exception 'os.job_open: birth.no_rulings: no ruling reaches this work' using errcode = 'OS001';
  end if;

  fn_order_screened.digest := pg_catalog.encode(pg_catalog.sha256(pg_catalog.convert_to(
    pg_catalog.json_build_object('message', message, 'words', words, 'headline', headline, 'output', output,
      'done', done, 'measure', measure, 'budget', budget,
      'assumptions', coalesce(assumptions, array[]::pg_catalog.text[]))::pg_catalog.text, 'UTF8')), 'hex');

  select s.id, s.answer, a.allowed, pg_catalog.bool_or(a.allowed is false) over () as denied
    into previous
    from os.screenings s left join os.screening_answers a on a.screening_id = s.id
   where s.what = 'brief' and s.came_through = fn_order_screened.came_through
     and (s.source_id = fn_order_screened.source or (s.source_id is null and fn_order_screened.source is null))
     and s.source_key = fn_order_screened.source_key and s.digest = fn_order_screened.digest
     and s.company_id = company and s.client_id is not distinct from client
   order by s.number desc limit 1;
  if previous.denied then
    fn_order_screened.answer := 'refused';
    return next;
    return;
  end if;

  -- A silent list supplies no links. Copy the question's own pairs,
  -- keeping the watermark of today's reading even after a withdrawal.
  if previous.answer = fn_order_screened.answer or (fn_order_screened.answer = 'passed' and previous.allowed) then
    select pg_catalog.array_agg(l.ruling_id order by r.key collate pg_catalog."C"),
           pg_catalog.array_agg(l.term order by r.key collate pg_catalog."C")
      into versions, numbers
      from os.screening_rulings l join os.rulings r on r.id = l.ruling_id
     where l.screening_id = previous.id;
    if fn_order_screened.answer = 'passed' or versions = fn_order_screened.rulings then
      if previous.allowed then
        fn_order_screened.answer := 'allowed';
        fn_order_screened.follows := previous.id;
        fn_order_screened.rulings := versions;
        fn_order_screened.terms := numbers;
      end if;
      return next;
      return;
    end if;
  end if;

  if fn_order_screened.answer in ('refused', 'asked') then
    perform os.fn_screen_keep('brief', fn_order_screened.answer, fn_order_screened.ruling_at, company, client,
      null, null, fn_order_screened.run, fn_order_screened.came_through, source, fn_order_screened.source_key,
      fn_order_screened.digest, null, null, actor, fn_order_screened.rulings, fn_order_screened.terms);
  end if;
  return next;
end
$door$;
revoke all on function os.fn_order_screened(pg_catalog.uuid, pg_catalog.uuid, pg_catalog.text, pg_catalog.uuid, pg_catalog.text, pg_catalog.uuid, pg_catalog.uuid, pg_catalog.text, pg_catalog.text, pg_catalog.text, pg_catalog.text, pg_catalog.text, pg_catalog.text, pg_catalog.text, pg_catalog.text[]) from public;
comment on function os.fn_order_screened(pg_catalog.uuid, pg_catalog.uuid, pg_catalog.text, pg_catalog.uuid, pg_catalog.text, pg_catalog.uuid, pg_catalog.uuid, pg_catalog.text, pg_catalog.text, pg_catalog.text, pg_catalog.text, pg_catalog.text, pg_catalog.text, pg_catalog.text, pg_catalog.text[]) is 'door of doors: judge the order before birth and keep a new refusal or question';

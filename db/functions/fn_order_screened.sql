-- The caller holds the message source or his principal. Read the latest
-- judgement of this subject before comparing versions. An older allowance
-- cannot come back when a later ruling is withdrawn.
create or replace function os.fn_order_screened(actor pg_catalog.uuid, came_through pg_catalog.text,
  source pg_catalog.uuid, source_key pg_catalog.text, company pg_catalog.uuid, client pg_catalog.uuid,
  message pg_catalog.text, words pg_catalog.text, headline pg_catalog.text, output pg_catalog.text,
  done pg_catalog.text, measure pg_catalog.text, budget pg_catalog.text, assumptions pg_catalog.text[])
  returns table (answer pg_catalog.text, ruling_at pg_catalog.int8, digest pg_catalog.text, follows pg_catalog.uuid,
                 rulings pg_catalog.uuid[], terms pg_catalog.int4[])
  language plpgsql security definer set search_path = pg_catalog, pg_temp
as $door$
declare
  previous pg_catalog.record;
  versions pg_catalog.uuid[];
  permitted pg_catalog.bool;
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
  if fn_order_screened.answer in ('refused', 'asked') then
    select s.id, s.answer into previous from os.screenings s
     where s.what = 'brief' and s.came_through = fn_order_screened.came_through
       and s.source_id is not distinct from source and s.source_key = fn_order_screened.source_key
       and s.company_id = company and s.client_id is not distinct from client and s.digest = fn_order_screened.digest
     order by s.number desc limit 1;
    if previous.answer = fn_order_screened.answer then
      versions := array(select l.ruling_id from os.screening_rulings l where l.screening_id = previous.id);
    end if;
    if versions @> fn_order_screened.rulings and versions <@ fn_order_screened.rulings then
      if fn_order_screened.answer = 'asked' then
        select a.allowed into permitted from os.screening_answers a where a.screening_id = previous.id;
        if permitted then
          fn_order_screened.answer := 'allowed';
          fn_order_screened.follows := previous.id;
        elsif not permitted then
          fn_order_screened.answer := 'refused';
        end if;
      end if;
    else
      perform os.fn_screen_keep('brief', fn_order_screened.answer, fn_order_screened.ruling_at, company, client,
        null, null, null, fn_order_screened.came_through, source, fn_order_screened.source_key,
        fn_order_screened.digest, null, null, actor, fn_order_screened.rulings, fn_order_screened.terms);
    end if;
  end if;
  return next;
end
$door$;
revoke all on function os.fn_order_screened(pg_catalog.uuid, pg_catalog.text, pg_catalog.uuid, pg_catalog.text, pg_catalog.uuid, pg_catalog.uuid, pg_catalog.text, pg_catalog.text, pg_catalog.text, pg_catalog.text, pg_catalog.text, pg_catalog.text, pg_catalog.text, pg_catalog.text[]) from public;
comment on function os.fn_order_screened(pg_catalog.uuid, pg_catalog.text, pg_catalog.uuid, pg_catalog.text, pg_catalog.uuid, pg_catalog.uuid, pg_catalog.text, pg_catalog.text, pg_catalog.text, pg_catalog.text, pg_catalog.text, pg_catalog.text, pg_catalog.text, pg_catalog.text[]) is 'door of doors: judge the order before birth and keep a new refusal or question';

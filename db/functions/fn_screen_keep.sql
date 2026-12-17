-- The caller supplies the judgement. Only a question calls for attention.
-- A run can bring a brief, but only a part's report uses up that run's
-- one screening row. Both kinds of event name the run that acted.
create or replace function os.fn_screen_keep(what pg_catalog.text, answer pg_catalog.text, ruling_at pg_catalog.int8,
  company pg_catalog.uuid, client pg_catalog.uuid, job pg_catalog.uuid, part pg_catalog.uuid, run pg_catalog.uuid,
  came_through pg_catalog.text, source pg_catalog.uuid, source_key pg_catalog.text, digest pg_catalog.text,
  follows pg_catalog.uuid, about pg_catalog.text, actor pg_catalog.uuid, rulings pg_catalog.uuid[], terms pg_catalog.int4[])
  returns pg_catalog.uuid
  language plpgsql security definer set search_path = pg_catalog, pg_temp
as $door$
declare
  payload pg_catalog.jsonb;
  made pg_catalog.uuid := pg_catalog.gen_random_uuid();
begin
  insert into os.screenings (id, what, answer, ruling_at, company_id, client_id, job_id, part_id, run_id,
    came_through, source_id, source_key, digest, follows, about, screened_by, screened_at)
  values (made, fn_screen_keep.what, fn_screen_keep.answer, fn_screen_keep.ruling_at, company, client, job, part,
    case when fn_screen_keep.what = 'part' then fn_screen_keep.run end,
    fn_screen_keep.came_through, source, fn_screen_keep.source_key, fn_screen_keep.digest,
    fn_screen_keep.follows, fn_screen_keep.about, actor, pg_catalog.clock_timestamp());
  insert into os.screening_rulings (screening_id, ruling_id, what, answer, term)
  select made, rulings[n.i], fn_screen_keep.what, fn_screen_keep.answer, terms[n.i]
    from pg_catalog.generate_subscripts(rulings, 1) n(i);

  if fn_screen_keep.answer in ('refused', 'asked') then
    payload := pg_catalog.jsonb_build_object('screening', made, 'rulings', coalesce(pg_catalog.cardinality(rulings), 0));
    if fn_screen_keep.answer = 'refused' then
      perform os.fn_event('screen.refused', actor, company, client, null, null, run, payload, false);
    else
      perform os.fn_event('screen.asked', actor, case when job is null then company end,
        case when job is null then client end, null, part, run, payload, true);
    end if;
  end if;
  return made;
end
$door$;
revoke all on function os.fn_screen_keep(pg_catalog.text, pg_catalog.text, pg_catalog.int8, pg_catalog.uuid, pg_catalog.uuid, pg_catalog.uuid, pg_catalog.uuid, pg_catalog.uuid, pg_catalog.text, pg_catalog.uuid, pg_catalog.text, pg_catalog.text, pg_catalog.uuid, pg_catalog.text, pg_catalog.uuid, pg_catalog.uuid[], pg_catalog.int4[]) from public;
comment on function os.fn_screen_keep(pg_catalog.text, pg_catalog.text, pg_catalog.int8, pg_catalog.uuid, pg_catalog.uuid, pg_catalog.uuid, pg_catalog.uuid, pg_catalog.uuid, pg_catalog.text, pg_catalog.uuid, pg_catalog.text, pg_catalog.text, pg_catalog.uuid, pg_catalog.text, pg_catalog.uuid, pg_catalog.uuid[], pg_catalog.int4[]) is 'door of doors: keep a screening and its versions and tell of a refusal or question';

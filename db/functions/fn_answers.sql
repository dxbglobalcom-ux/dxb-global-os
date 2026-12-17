-- The allowance at birth belongs to the question the birth follows.
-- Later ones belong directly to the job. Order by screening number so
-- even a clock correction cannot bury the answer just given.
create or replace function os.fn_answers(job pg_catalog.uuid)
  returns table (headline pg_catalog.text, body pg_catalog.text)
  language plpgsql stable security definer set search_path = pg_catalog, pg_temp
as $door$
declare
  item pg_catalog.record;
  entries pg_catalog.json[] := '{}';
  entry pg_catalog.json;
  candidate pg_catalog.text;
begin
  fn_answers.headline := 'Answered by the CEO: 0';
  fn_answers.body := pg_catalog.json_build_object('answers', entries, 'more', 0)::pg_catalog.text;
  for item in
    select a.screening_id, pg_catalog.count(*) over () as total
      from os.screenings s join os.screening_answers a on a.screening_id = coalesce(s.follows, s.id)
     where s.job_id = fn_answers.job and a.allowed
     order by s.number desc
  loop
    -- Fetch only the words we try to fit. Escaping can make a short
    -- answer long, so measure the complete object including the count.
    select pg_catalog.json_build_object('about', s.about, 'rulings', array(
             select r.key from os.screening_rulings l join os.rulings r on r.id = l.ruling_id
              where l.screening_id = s.id order by r.key collate pg_catalog."C"
           ), 'words', a.words, 'at', pg_catalog.to_char(a.decided_at at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"'))
      into strict entry
      from os.screening_answers a join os.screenings s on s.id = a.screening_id
     where a.screening_id = item.screening_id;
    entries := pg_catalog.array_append(entries, entry);
    candidate := pg_catalog.json_build_object('answers', entries,
      'more', item.total - pg_catalog.cardinality(entries))::pg_catalog.text;
    exit when pg_catalog.cardinality(entries) > 1 and pg_catalog.char_length(candidate) > 8000;
    fn_answers.headline := 'Answered by the CEO: ' || item.total::pg_catalog.text;
    fn_answers.body := candidate;
  end loop;
  return next;
end
$door$;
revoke all on function os.fn_answers(pg_catalog.uuid) from public;
comment on function os.fn_answers(pg_catalog.uuid) is 'door of doors: give the newest allowances of this job and count any left out';

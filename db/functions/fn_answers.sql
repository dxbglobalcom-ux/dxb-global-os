-- Only the event numbers order the different kinds, even if the clock goes
-- back. Carry the record keys and fetch only the answers we try to fit.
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
    select e.type, e.payload ->> 'request' as request, e.payload ->> 'screening' as screening, e.payload ->> 'ask' as ask,
           e.payload ->> 'verdict' as verdict, pg_catalog.count(*) over () as total,
           pg_catalog.count(*) filter (where e.type = 'approval.answered') over () as clients
      from os.events e
     where e.job_id = fn_answers.job and (
       e.type in ('choice.answered', 'verdict.given', 'approval.answered', 'release.answered') or
       (e.type = 'screen.answered' and (e.payload ->> 'allowed' = 'true' or exists (
         select 1 from os.screenings s where s.id = (e.payload ->> 'screening')::pg_catalog.uuid
           and s.job_id = e.job_id and s.subject = 'delivery'
       ))))
     order by e.id desc
  loop
    case item.type
      when 'release.answered' then
        select pg_catalog.json_build_object('of', 'release', 'request', r.request_id, 'artifact', r.artifact,
                 'approved', r.approved, 'words', r.words,
                 'at', pg_catalog.to_char(r.decided_at at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"'))
          into strict entry from os.releases r
         where r.job_id = fn_answers.job and r.request_id = item.request::pg_catalog.uuid;
      when 'screen.answered' then
        select case when s.subject = 'delivery' then
            pg_catalog.json_build_object('of', 'delivery.screen', 'artifact', s.artifact, 'allowed', a.allowed,
              'words', a.words, 'at', pg_catalog.to_char(a.decided_at at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"'))
          else pg_catalog.json_build_object('of', 'screen', 'about', s.about, 'words', a.words,
                 'at', pg_catalog.to_char(a.decided_at at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"'),
                 'rulings', array(
                   select r.key from os.screening_rulings l join os.rulings r on r.id = l.ruling_id
                    where l.screening_id = s.id order by r.key collate pg_catalog."C"
                 )) end
          into strict entry
          from os.screening_answers a join os.screenings s on s.id = a.screening_id
         where s.job_id = fn_answers.job and s.id = item.screening::pg_catalog.uuid and (a.allowed or s.subject = 'delivery');
      when 'choice.answered' then
        select pg_catalog.json_build_object('of', 'choice', 'about', q.about, 'words', c.words,
                 'at', pg_catalog.to_char(c.decided_at at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"'),
                 'picked', c.picked, 'offered', array(
                   select v.artifact from os.ask_versions v where v.ask_id = q.id order by v.place
                 ))
          into strict entry
          from os.choices c join os.asks q on q.id = c.ask_id
         where q.job_id = fn_answers.job and q.id = item.ask::pg_catalog.uuid;
      when 'verdict.given' then
        select pg_catalog.json_build_object('of', 'verdict', 'about', a.about, 'words', v.words,
                 'at', pg_catalog.to_char(v.given_at at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"'),
                 'artifact', v.artifact, 'level', v.level)
          into strict entry
          from os.verdicts v join os.artifacts a on a.job_id = v.job_id and a.number = v.artifact
         where v.job_id = fn_answers.job and v.number = item.verdict::pg_catalog.int8;
      when 'approval.answered' then
        -- A client's message still needs screening before anyone can read it here.
        select pg_catalog.json_build_object('of', 'approval', 'about', q.about, 'words', null,
                 'at', pg_catalog.to_char(a.given_at at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"'),
                 'artifact', a.artifact, 'approved', a.approved, 'unread', a.words is not null)
          into strict entry
          from os.approvals a join os.asks q on q.id = a.ask_id
         where q.job_id = fn_answers.job and q.id = item.ask::pg_catalog.uuid;
    end case;
    -- Escaping can make a short answer long. Measure the complete object
    -- including the count, but always give the newest answer in full.
    entries := pg_catalog.array_append(entries, entry);
    candidate := pg_catalog.json_build_object('answers', entries,
      'more', item.total - pg_catalog.cardinality(entries))::pg_catalog.text;
    exit when pg_catalog.cardinality(entries) > 1 and pg_catalog.char_length(candidate) > 8000;
    fn_answers.headline := 'Answered by the CEO: ' || (item.total - item.clients)::pg_catalog.text;
    if item.clients > 0 then
      fn_answers.headline := fn_answers.headline || ', by the client: ' || item.clients::pg_catalog.text;
    end if;
    fn_answers.body := candidate;
  end loop;
  return next;
end
$door$;
revoke all on function os.fn_answers(pg_catalog.uuid) from public;
comment on function os.fn_answers(pg_catalog.uuid) is 'door of doors: give the newest answers in event order and count those left out';

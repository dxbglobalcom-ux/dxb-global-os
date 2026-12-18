-- The caller answers for the message or the CEO's turn. The source owns
-- the number even if our understanding of the sender or the deal changes.
create or replace function os.job_open(actor pg_catalog.uuid, run pg_catalog.uuid, came_through pg_catalog.text,
  source pg_catalog.uuid, use pg_catalog.uuid, authority pg_catalog.uuid, company pg_catalog.uuid, deal pg_catalog.uuid,
  job_type pg_catalog.uuid, source_key pg_catalog.text, digest pg_catalog.text, said_at pg_catalog.timestamptz,
  headline pg_catalog.text, words pg_catalog.text, output pg_catalog.text, done pg_catalog.text, measure pg_catalog.text,
  value_tier pg_catalog.text, due_at pg_catalog.timestamptz, budget pg_catalog.text, assumptions pg_catalog.text[])
  returns table (answer pg_catalog.text, job pg_catalog.uuid)
  language plpgsql security definer set search_path = pg_catalog, pg_temp
as $door$
declare
  controls constant pg_catalog.text := E'[\\u0001-\\u001f\\u007f-\\u009f\\u2028\\u2029]';
  edges    constant pg_catalog.text := E'[\\u0020\\u00a0\\u00ad\\u061c\\u1680\\u180e\\u2000-\\u200f\\u202a-\\u202f\\u205f-\\u206f\\u3000\\ufeff]';
  visible  constant pg_catalog.text := E'[^\\u0001-\\u001f\\u007f-\\u009f\\u2028\\u2029\\u0020\\u00a0\\u00ad\\u061c\\u1680\\u180e\\u2000-\\u200f\\u202a-\\u202f\\u205f-\\u206f\\u3000\\ufeff]';
  outside  pg_catalog.bool := job_open.came_through = 'client';
  internal pg_catalog.bool := not outside and job_open.deal is null;
  line     pg_catalog.text;
  giver    pg_catalog.uuid;
  original pg_catalog.record;
  first_terms pg_catalog.jsonb;
  same     pg_catalog.bool;
  locked_deal pg_catalog.uuid;
  facts    pg_catalog.record;
  client   pg_catalog.uuid;
  master   pg_catalog.uuid;
  pinned   pg_catalog.uuid;
  terms    pg_catalog.text;
  card     pg_catalog.record;
  failed   pg_catalog.text;
  payload  pg_catalog.jsonb;
  initial_parts os.job_type_parts[];
  edges_of_type os.job_type_part_needs[];
  first_is_screen pg_catalog.bool;
begin
  if job_open.actor is null or job_open.came_through is null or
     job_open.came_through not in ('client', 'ceo', 'clock', 'revenue', 'owner') or
     job_open.said_at is null or not pg_catalog.isfinite(job_open.said_at) or
     (outside and job_open.run is not null) or
     (job_open.came_through in ('clock', 'revenue', 'owner') and job_open.deal is not null) or
     pg_catalog.num_nonnulls(job_open.source, job_open.use, job_open.authority, job_open.digest) <>
       (case when outside then 4 else 0 end) or
     pg_catalog.num_nonnulls(job_open.company, job_open.job_type, job_open.output, job_open.done,
                             job_open.measure, job_open.value_tier) <> (case when internal then 6 else 0 end) or
     (job_open.due_at is not null and (not internal or
       job_open.due_at < '2000-01-01 00:00:00+00'::pg_catalog.timestamptz or
       job_open.due_at >= '10000-01-01 00:00:00+00'::pg_catalog.timestamptz)) or
     job_open.value_tier not in ('simple', 'normal', 'valuable') or
     job_open.digest collate pg_catalog."C" !~ '^[0-9a-f]{64}$' then
    raise exception 'os.job_open: give the arguments required for this way of opening a job'
      using errcode = 'invalid_parameter_value';
  end if;
  if job_open.source_key is null or pg_catalog.octet_length(job_open.source_key) not between 1 and 1000 or
     job_open.source_key collate pg_catalog."C" ~ controls or
     (pg_catalog.left(job_open.source_key, 1) || pg_catalog.right(job_open.source_key, 1)) collate pg_catalog."C" ~ edges or
     job_open.headline is null or pg_catalog.char_length(job_open.headline) > 200 or
     pg_catalog.char_length(job_open.budget) > 200 or
     job_open.words is null or job_open.words collate pg_catalog."C" !~ visible then
    raise exception 'os.job_open: give a message key, a headline and the original words within their limits'
      using errcode = 'invalid_parameter_value';
  end if;
  if job_open.assumptions is not null and (pg_catalog.array_ndims(job_open.assumptions) <> 1 or
     pg_catalog.array_lower(job_open.assumptions, 1) <> 1 or
     pg_catalog.cardinality(job_open.assumptions) not between 1 and 20) then
    raise exception 'os.job_open: give one to twenty assumptions or omit the list' using errcode = 'invalid_parameter_value';
  end if;
  foreach line in array pg_catalog.array_remove(array[job_open.headline, job_open.budget], null)
                        || job_open.assumptions loop
    if line is null or pg_catalog.char_length(line) not between 1 and 300 or line collate pg_catalog."C" ~ controls or
       (pg_catalog.left(line, 1) || pg_catalog.right(line, 1)) collate pg_catalog."C" ~ edges then
      raise exception 'os.job_open: give visible single lines for the headline, budget and assumptions'
        using errcode = 'invalid_parameter_value';
    end if;
  end loop;
  if internal then
    foreach line in array array[job_open.output, job_open.done, job_open.measure] loop
      if pg_catalog.char_length(line) > 1000 or line collate pg_catalog."C" !~ visible then
        raise exception 'os.job_open: each term needs visible text within a thousand characters'
          using errcode = 'invalid_parameter_value';
      end if;
    end loop;
  end if;
  if pg_catalog.current_setting('transaction_isolation') <> 'read committed' then
    raise exception 'os.job_open: law.read_committed: use a read committed transaction' using errcode = 'OS001';
  end if;
  if job_open.said_at > pg_catalog.clock_timestamp() then
    raise exception 'os.job_open: the order cannot come from the future' using errcode = 'invalid_parameter_value';
  end if;
  if job_open.came_through not in ('client', 'ceo') then
    raise exception 'os.job_open: birth.door_closed: this way of opening a job is closed' using errcode = 'OS001';
  end if;

  if outside then
    perform s.id from os.message_sources s where s.id = job_open.source for no key update;
    if not found or not exists (
      select 1 from os.message_sources s join os.channel_uses u on u.channel_id = s.channel_id
       where s.id = job_open.source and u.id = job_open.use
    ) or not exists (select 1 from os.contact_authorities a where a.id = job_open.authority) then
      raise exception 'os.job_open: name a source and use of one channel and an existing authority'
        using errcode = 'invalid_parameter_value';
    end if;
  else
    select p.id into giver from os.principals p where p.is_ceo for no key update;
    if not found then
      raise exception 'os.job_open: the CEO has no principal' using errcode = 'invalid_parameter_value';
    end if;
  end if;

  -- A birth committed during the wait is visible only in a new statement.
  -- Replacements on the desk and changes to the job cannot change the order.
  select b.job_id, b.use_id, b.authority_id, b.digest, b.deal_id, b.company_id, b.job_type_id,
         brief.headline, brief.body as words, t.body as terms
    into original
    from os.job_births b
    left join os.desk_entries brief on brief.job_id = b.job_id and brief.kind = 'brief' and brief.replaces is null
    left join os.desk_entries t on t.job_id = b.job_id and t.kind = 'terms' and t.replaces is null
   where b.came_through = job_open.came_through and b.source_key = job_open.source_key
     and (b.source_id = job_open.source or (b.source_id is null and job_open.source is null));
  if found then
    same := original.words is not distinct from job_open.words;
    if outside then
      same := same and original.use_id is not distinct from job_open.use
                   and original.authority_id is not distinct from job_open.authority
                   and original.digest is not distinct from job_open.digest;
    else
      -- A signed deal fixes the sold fields. Only internal orders give
      -- them as arguments. The first terms keep the caller's additions.
      first_terms := original.terms::pg_catalog.jsonb;
      same := same and original.deal_id is not distinct from job_open.deal
                   and original.headline is not distinct from job_open.headline
                   and (first_terms ->> 'budget') is not distinct from job_open.budget
                   and (first_terms -> 'assumptions') is not distinct from
                       pg_catalog.to_jsonb(coalesce(job_open.assumptions, array[]::pg_catalog.text[]));
      if internal then
        same := same and original.company_id is not distinct from job_open.company
                     and original.job_type_id is not distinct from job_open.job_type
                     and (first_terms ->> 'output') is not distinct from job_open.output
                     and (first_terms ->> 'done') is not distinct from job_open.done
                     and (first_terms ->> 'measure') is not distinct from job_open.measure
                     and (first_terms ->> 'value') is not distinct from job_open.value_tier
                     and (first_terms ->> 'due') is not distinct from
                         pg_catalog.to_char(job_open.due_at at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"');
      end if;
    end if;
    if same is not true then
      raise exception 'os.job_open: birth.source_reused: the key does not repeat the same order' using errcode = 'OS001';
    end if;
    job_open.job := original.job_id;
    job_open.answer := 'again';
    return next;
    return;
  end if;

  -- Only a deal we actually locked can supply terms. A row first visible
  -- after a failed lookup must wait for another call.
  if job_open.deal is not null then
    select d.id into locked_deal from os.deals d where d.id = job_open.deal for no key update;
  end if;
  -- This reading decides authority, use and commission. The first two belong to the
  -- message's instant. A deal may have been signed since the message came.
  select s.channel_id, a.contact_id, a.party_id,
         r.kind = 'client' and c.erased_at is null and (s.party_id is null or s.party_id = a.party_id)
           and a.starts_at <= job_open.said_at and (a.ends_at is null or job_open.said_at < a.ends_at)
           and r.starts_at <= job_open.said_at and (r.ends_at is null or job_open.said_at < r.ends_at) as authorised,
         u.company_id = r.company_id and u.channel_id = s.channel_id and (u.client_id is null or u.client_id = r.id)
           and u.starts_at <= job_open.said_at and (u.ends_at is null or job_open.said_at < u.ends_at) as theirs,
         d.id is not null and d.signed_at <= instant.at_birth and d.ends_at is null
           and (not outside or d.client_id = r.id) as commissioned,
         history.taken, case when d.id is not null then coalesce(history.last_turn, 0)::pg_catalog.int8 + 1 end as next_turn,
         instant.at_birth,
         d.company_id, d.client_id, d.job_type_id, d.output, d.done, d.measure, d.value_tier, d.due_at
    into strict facts
    from (select pg_catalog.clock_timestamp() as at_birth) instant
    left join os.message_sources s on s.id = job_open.source
    left join os.contact_authorities a on a.id = job_open.authority
    left join os.relationships r on r.id = a.relationship_id
    left join os.contacts c on c.id = a.contact_id
    left join os.channel_uses u on u.id = job_open.use
    left join os.deals d on d.id = locked_deal
    -- A deal comes back only if every job ended at its screening.
    -- Count even a broken run of another part as work already started.
    cross join lateral (
      select pg_catalog.max(b.turn) as last_turn,
             pg_catalog.bool_or(j.status <> 'cancelled' or not exists (
               select 1 from os.screenings sc
                 join os.parts p on p.id = sc.part_id and p.rule = 'halal.screen'
                 left join os.screening_answers ans on ans.screening_id = sc.id
                where sc.job_id = b.job_id and (sc.answer = 'refused' or ans.allowed is false)
                  and not exists (
                    select 1 from os.runs x where x.job_id = b.job_id and x.part_id <> sc.part_id
                  )
             )) as taken
        from os.job_births b join os.jobs j on j.id = b.job_id
       where b.deal_id = d.id
    ) history;
  if outside and facts.authorised is not true then
    raise exception 'os.job_open: birth.not_authorised: the sender cannot give this order' using errcode = 'OS001';
  end if;
  if outside and facts.theirs is not true then
    raise exception 'os.job_open: birth.channel_not_theirs: this use cannot carry the order' using errcode = 'OS001';
  end if;
  if not internal and facts.commissioned is not true then
    raise exception 'os.job_open: birth.no_commission: a current signed commission is required' using errcode = 'OS001';
  end if;
  if facts.taken then
    raise exception 'os.job_open: birth.deal_has_a_job: the commission has already been used' using errcode = 'OS001';
  end if;
  if not internal then
    job_open.company := facts.company_id;
    client := facts.client_id;
    job_open.job_type := facts.job_type_id;
    job_open.output := facts.output;
    job_open.done := facts.done;
    job_open.measure := facts.measure;
    job_open.value_tier := facts.value_tier;
    job_open.due_at := facts.due_at;
  end if;
  if job_open.value_tier <> 'normal' then
    raise exception 'os.job_open: birth.tier_closed: this tier cannot be served yet' using errcode = 'OS001';
  end if;

  -- Take one snapshot of the type, its book and its checks. Count open
  -- jobs across all types and break ties by agent id.
  select (select p.id from os.agents a join os.principals p on p.agent_id = a.id
           where a.seat_role_id = t.owner_seat_role_id and a.status = 'active'
           order by (select pg_catalog.count(*) from os.jobs j where j.owner_id = p.id
                      and j.status in ('received', 'routed', 'working', 'waiting')), a.id limit 1),
         (select b.id from os.books b where b.job_type_id = t.id order by b.version desc limit 1),
         (select pg_catalog.array_agg(i) from os.job_type_parts i where i.job_type_id = t.id),
         array(select n from os.job_type_part_needs n where n.job_type_id = t.id),
         (select pg_catalog.count(*) = 1 and pg_catalog.bool_and(
            i.kind = 'check' and i.origin = 'class' and i.lane = 'seat' and i.seat_role_id <> t.owner_seat_role_id
            and i.place = (select pg_catalog.min(x.place) from os.job_type_parts x where x.job_type_id = t.id))
          from os.job_type_parts i where i.job_type_id = t.id and i.rule = 'halal.screen')
    into master, pinned, initial_parts, edges_of_type, first_is_screen
    from os.job_types t
   where t.id = job_open.job_type
     and exists (select 1 from os.companies c where c.id = job_open.company)
     and exists (select 1 from os.principals p where p.id = job_open.actor and
                 p.kind = case when outside then 'service' else 'agent' end)
     and (job_open.run is null or exists (select 1 from os.runs r where r.id = job_open.run));
  if not found then
    raise exception 'os.job_open: give a valid company, type, acting principal and run where applicable'
      using errcode = 'invalid_parameter_value';
  end if;
  if master is null then
    raise exception 'os.job_open: birth.no_master: the type has no active master' using errcode = 'OS001';
  end if;
  if initial_parts is null then
    raise exception 'os.job_open: birth.no_first_part: the type has no starting instructions' using errcode = 'OS001';
  end if;
  if first_is_screen is not true then
    raise exception 'os.job_open: birth.no_screening: begin with one independent screening' using errcode = 'OS001';
  end if;
  if not exists (
    select 1 from os.fn_rulings_in_force() r
     where r.reach in ('all', case when client is null then 'own' else 'client' end)
  ) then
    raise exception 'os.job_open: birth.no_rulings: no ruling reaches this work' using errcode = 'OS001';
  end if;
  terms := pg_catalog.json_build_object('output', job_open.output, 'done', job_open.done, 'measure', job_open.measure,
    'value', job_open.value_tier, 'due', pg_catalog.to_char(job_open.due_at at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"'),
    'budget', job_open.budget, 'assumptions', coalesce(job_open.assumptions, array[]::pg_catalog.text[]))::pg_catalog.text;

  -- Two sources can first need this contact at once. Read the winner's
  -- principal in a new statement after the unique key lets us through.
  if outside then
    insert into os.principals (id, kind, contact_id)
    values (pg_catalog.gen_random_uuid(), 'external', facts.contact_id)
    on conflict (contact_id) do nothing;
    select p.id into strict giver from os.principals p where p.contact_id = facts.contact_id;
  end if;
  job_open.job := pg_catalog.gen_random_uuid();
  insert into os.jobs (id, company_id, client_id, job_type_id, book_id, came_through, giver_id, owner_id,
                       value_tier, priority, due_at, status)
  values (job_open.job, job_open.company, client, job_open.job_type, pinned, job_open.came_through, giver, master,
          job_open.value_tier, 0, job_open.due_at, 'received');
  insert into os.job_births (job_id, company_id, client_id, came_through, giver_id, job_type_id, deal_id, turn,
    source_id, use_id, channel_id, authority_id, contact_id, party_id, source_key, digest, said_at, born_at)
  values (job_open.job, job_open.company, client, job_open.came_through, giver, job_open.job_type, locked_deal, facts.next_turn,
    job_open.source, job_open.use, facts.channel_id, job_open.authority, facts.contact_id, facts.party_id,
    job_open.source_key, job_open.digest, job_open.said_at, facts.at_birth);

  failed := os.fn_look('os:company:' || job_open.company::pg_catalog.text);
  payload := pg_catalog.jsonb_build_object('through', job_open.came_through);
  if failed is not null then
    payload := payload || pg_catalog.jsonb_build_object('look', failed);
  end if;
  perform os.fn_event('job.opened', job_open.actor, null, null, job_open.job, null, job_open.run, payload, false);

  perform os.fn_desk_write(job_open.job, null, null, job_open.actor, pg_catalog.gen_random_uuid(), 'brief',
    null, job_open.headline, job_open.words, null, false, null, null, null);
  perform os.fn_desk_write(job_open.job, null, null, job_open.actor, pg_catalog.gen_random_uuid(), 'terms',
    null, 'What is owed, and when it is done', terms, null, false, null, null, null);
  if client is not null then
    select * into strict card from os.fn_client_card(job_open.company, client);
    perform os.fn_desk_write(job_open.job, null, null, job_open.actor, pg_catalog.gen_random_uuid(), 'card',
      null, card.headline, card.body, null, false, null, null, null);
  end if;

  perform os.fn_first_parts(job_open.job, job_open.actor, job_open.run, initial_parts, edges_of_type);
  perform os.job_transition(job_open.job, 'routed', job_open.actor, null, job_open.run);
  -- Every birth has a part and all are still ready or waiting.
  if pinned is not null and exists (select 1 from os.fn_needs_unmet(pinned)) then
    perform os.job_transition(job_open.job, 'waiting', job_open.actor, 'need', job_open.run);
  end if;
  job_open.answer := 'born';
  return next;
end
$door$;
revoke all on function os.job_open(pg_catalog.uuid, pg_catalog.uuid, pg_catalog.text, pg_catalog.uuid, pg_catalog.uuid, pg_catalog.uuid, pg_catalog.uuid, pg_catalog.uuid, pg_catalog.uuid, pg_catalog.text, pg_catalog.text, pg_catalog.timestamptz, pg_catalog.text, pg_catalog.text, pg_catalog.text, pg_catalog.text, pg_catalog.text, pg_catalog.text, pg_catalog.timestamptz, pg_catalog.text, pg_catalog.text[]) from public;
comment on function os.job_open(pg_catalog.uuid, pg_catalog.uuid, pg_catalog.text, pg_catalog.uuid, pg_catalog.uuid, pg_catalog.uuid, pg_catalog.uuid, pg_catalog.uuid, pg_catalog.uuid, pg_catalog.text, pg_catalog.text, pg_catalog.timestamptz, pg_catalog.text, pg_catalog.text, pg_catalog.text, pg_catalog.text, pg_catalog.text, pg_catalog.text, pg_catalog.timestamptz, pg_catalog.text, pg_catalog.text[]) is 'door of doors: open a whole job on its order or return the job that order already opened';

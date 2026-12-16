create schema tb;
grant usage, create on schema tb to os_owner;
begin;
set local role os_owner;
create function tb.job(parts integer, part_kind text default 'work', owner uuid default 'c0000000-0000-4000-8000-000000000023', priority integer default 1)
returns uuid language plpgsql as $$
declare j uuid := gen_random_uuid(); p uuid; i int;
begin
  insert into os.jobs (id, company_id, client_id, job_type_id, book_id, came_through, giver_id, owner_id, value_tier, priority, due_at, wake_at, not_after, status, waits_on, status_event_id)
  values (j, 'c0000000-0000-4000-8000-000000000001', 'c0000000-0000-4000-8000-000000000003', 'c0000000-0000-4000-8000-000000000024', 'c0000000-0000-4000-8000-000000000025', 'ceo', 'c0000000-0000-4000-8000-000000000011', owner, 'normal', priority, null, null, null, 'received', null, null);
  perform os.job_transition(j, 'routed', 'c0000000-0000-4000-8000-000000000010', null, null);
  for i in 1..parts loop
    p := gen_random_uuid();
    insert into os.parts (id, job_id, company_id, kind, origin, reason, rule, mandatory, lane, seat_role_id, agent_id, wake_at, not_after, status, status_event_id, attempts, cap)
    values (p, j, 'c0000000-0000-4000-8000-000000000001', part_kind, 'own', null, null, true, 'seat', 'c0000000-0000-4000-8000-000000000021', null, null, null, 'waiting', null, 0, 3);
    perform os.part_transition(p, 'ready', 'c0000000-0000-4000-8000-000000000010', null);
  end loop;
  return j;
end $$;
commit;

-- A job and the parts that carry it (PLAN.md §2 D, §2 E). A part belongs to one job, and both ends of a
-- dependency belong to that same job. What the owner asked another seat to do carries the owner's reason.
-- What the job's class requires carries the rule and stays mandatory, as does every check.
-- A key that names a client says nothing when the client is absent. So a job and its event must agree twice:
-- on whether the company does this work for itself, and on the client where there is one.
-- The two doors change a status together with its event. The guard checks that bond even for the owner.
-- It stands here in its whole first form, repeated by db/functions/fn_moved.sql on every run. Nothing here
-- calls a door or depends on a word the reference pass has yet to put in the catalogue.
set local role os_owner;

create table os.jobs (
  id              pg_catalog.uuid primary key,
  company_id      pg_catalog.uuid not null references os.companies (id) on delete restrict,
  client_id       pg_catalog.uuid,
  own             pg_catalog.bool generated always as (client_id is null) stored,
  job_type_id     pg_catalog.uuid references os.job_types (id) on delete restrict,
  book_id         pg_catalog.uuid,
  came_through    pg_catalog.text not null,
  giver_id        pg_catalog.uuid not null references os.principals (id) on delete restrict,
  owner_id        pg_catalog.uuid not null references os.principals (id) on delete restrict,
  value_tier      pg_catalog.text not null,
  priority        pg_catalog.int4 not null,
  due_at          pg_catalog.timestamptz,
  wake_at         pg_catalog.timestamptz,
  not_after       pg_catalog.timestamptz,
  status          pg_catalog.text not null,
  waits_on        pg_catalog.text,
  status_event_id pg_catalog.int8 references os.events (id) on delete restrict,
  constraint jobs_company_id_key unique (company_id, id),
  constraint jobs_id_own_key unique (id, own),
  constraint jobs_id_client_key unique (id, client_id),
  constraint jobs_client_fkey foreign key (company_id, client_id) references os.clients (company_id, id) on delete restrict,
  constraint jobs_book_fkey foreign key (book_id, job_type_id) references os.books (id, job_type_id) on delete restrict,
  constraint jobs_book_needs_a_type_check check (book_id is null or job_type_id is not null),
  constraint jobs_came_through_check check (came_through in ('ceo', 'client', 'clock', 'revenue', 'owner')),
  constraint jobs_inside_door_check check (client_id is not null or came_through <> 'client'),
  constraint jobs_value_tier_check check (value_tier in ('simple', 'normal', 'valuable')),
  constraint jobs_due_at_check check (pg_catalog.isfinite(due_at)),
  constraint jobs_due_time_check check (
    (wake_at is null or pg_catalog.isfinite(wake_at)) and
    (not_after is null or (wake_at is not null and pg_catalog.isfinite(not_after) and not_after >= wake_at))),
  constraint jobs_status_check check (status in ('received', 'routed', 'working', 'waiting', 'delivered', 'closed', 'cancelled', 'failed')),
  constraint jobs_waits_on_check check (
    (status = 'waiting') = (waits_on is not null) and
    (waits_on is null or waits_on in ('need', 'ruling', 'choice', 'approval', 'release'))),
  constraint jobs_routed_has_a_type_check check (status in ('received', 'cancelled', 'failed') or job_type_id is not null)
);
comment on table os.jobs is 'the work a company takes on, for a client or for itself, and the last move of that work';

create table os.parts (
  id              pg_catalog.uuid primary key,
  job_id          pg_catalog.uuid not null,
  company_id      pg_catalog.uuid not null,
  kind            pg_catalog.text not null,
  origin          pg_catalog.text not null,
  reason          pg_catalog.text,
  rule            pg_catalog.text,
  mandatory       pg_catalog.bool not null,
  lane            pg_catalog.text not null,
  seat_role_id    pg_catalog.uuid not null references os.seat_roles (id) on delete restrict,
  agent_id        pg_catalog.uuid,
  wake_at         pg_catalog.timestamptz,
  not_after       pg_catalog.timestamptz,
  status          pg_catalog.text not null,
  status_event_id pg_catalog.int8 references os.events (id) on delete restrict,
  constraint parts_job_id_key unique (job_id, id),
  constraint parts_job_fkey foreign key (company_id, job_id) references os.jobs (company_id, id) on delete restrict,
  constraint parts_agent_fkey foreign key (agent_id, seat_role_id) references os.agents (id, seat_role_id) on delete restrict,
  constraint parts_kind_check check (kind in ('plan', 'work', 'check', 'walk')),
  constraint parts_origin_check check (origin in ('own', 'called', 'class')),
  constraint parts_called_has_a_reason_check check (origin <> 'called' or
    (reason is not null and reason ~ '[^[:space:]]' and pg_catalog.length(reason) <= 500 and rule is null)),
  constraint parts_called_is_work_check check (origin <> 'called' or kind = 'work'),
  constraint parts_class_has_a_rule_check check (origin <> 'class' or
    (rule is not null and pg_catalog.length(rule) <= 64 and
     rule ~ '^[a-z][a-z0-9]*(_[a-z0-9]+)*([.][a-z][a-z0-9]*(_[a-z0-9]+)*)*$' and reason is null)),
  constraint parts_own_has_neither_check check (origin <> 'own' or (reason is null and rule is null)),
  constraint parts_class_is_mandatory_check check (origin <> 'class' or mandatory),
  constraint parts_check_is_mandatory_check check (kind <> 'check' or mandatory),
  constraint parts_lane_check check (lane in ('seat', 'studio', 'machine')),
  constraint parts_due_time_check check (
    (wake_at is null or pg_catalog.isfinite(wake_at)) and
    (not_after is null or (wake_at is not null and pg_catalog.isfinite(not_after) and not_after >= wake_at))),
  constraint parts_status_check check (status in ('waiting', 'ready', 'working', 'done', 'failed', 'blocked'))
);
comment on table os.parts is 'the parts of a job, why each was opened and which must finish for delivery';

create table os.part_dependencies (
  part_id  pg_catalog.uuid not null,
  needs_id pg_catalog.uuid not null,
  job_id   pg_catalog.uuid not null,
  primary key (part_id, needs_id),
  constraint part_dependencies_part_fkey foreign key (job_id, part_id) references os.parts (job_id, id) on delete restrict,
  constraint part_dependencies_needs_fkey foreign key (job_id, needs_id) references os.parts (job_id, id) on delete restrict,
  constraint part_dependencies_other_check check (part_id <> needs_id)
);
comment on table os.part_dependencies is 'which other parts of the same job must finish before a part can start';
-- The primary key finds what a part needs. A failure goes the other way at every step.
create index part_dependencies_needs_idx on os.part_dependencies (needs_id, part_id);

alter table os.events
  add column job_id pg_catalog.uuid,
  add column part_id pg_catalog.uuid,
  add column own pg_catalog.bool generated always as (client_id is null) stored,
  drop constraint events_company_id_fkey,
  drop constraint events_client_fkey,
  add constraint events_company_id_fkey foreign key (company_id) references os.companies (id) on delete restrict,
  add constraint events_client_fkey foreign key (company_id, client_id) references os.clients (company_id, id) on delete restrict,
  add constraint events_job_fkey foreign key (company_id, job_id) references os.jobs (company_id, id) on delete restrict,
  add constraint events_job_own_fkey foreign key (job_id, own) references os.jobs (id, own) on delete restrict,
  add constraint events_job_client_fkey foreign key (job_id, client_id) references os.jobs (id, client_id) on delete restrict,
  add constraint events_part_fkey foreign key (job_id, part_id) references os.parts (job_id, id) on delete restrict,
  add constraint events_job_check check (job_id is null or company_id is not null),
  add constraint events_part_check check (part_id is null or job_id is not null);
comment on table os.events is 'what happened: one row for one happening a door records, kept whole for everyone — a gap in its numbers is no removal and names no door';

alter table os.event_types drop constraint event_types_slug_check,
  add constraint event_types_slug_check check (slug ~ '^[a-z][a-z0-9]*(_[a-z0-9]+)*([.][a-z][a-z0-9]*(_[a-z0-9]+)*)+$');

drop function if exists os.fn_event(pg_catalog.text, pg_catalog.uuid, pg_catalog.uuid, pg_catalog.uuid, pg_catalog.jsonb, pg_catalog.bool);

create function os.fn_moved() returns pg_catalog.trigger
  language plpgsql security definer set search_path = pg_catalog, pg_temp
as $guard$
declare
  job_id_expected  pg_catalog.uuid;
  part_id_expected pg_catalog.uuid;
  wait_before      pg_catalog.text;
  wait_now         pg_catalog.text;
  inserted_by      pg_catalog.xid;
  top_id           pg_catalog.numeric;
  distance         pg_catalog.numeric;
begin
  if TG_WHEN <> 'AFTER' or TG_LEVEL <> 'ROW' or TG_OP not in ('INSERT', 'UPDATE') or TG_NARGS <> 2 then
    raise exception 'os.fn_moved: the trigger % on %.% must run after each insert or update and name the family and first status',
      TG_NAME, TG_TABLE_SCHEMA, TG_TABLE_NAME using errcode = 'trigger_protocol_violated';
  end if;
  if TG_OP = 'INSERT' then
    if new.status is distinct from TG_ARGV[1] or new.status_event_id is not null then
      raise exception 'os.fn_moved: a row of %.% starts in its first status with no move', TG_TABLE_SCHEMA, TG_TABLE_NAME
        using errcode = 'restrict_violation';
    end if;
    return null;
  end if;

  if TG_ARGV[0] = 'job' then
    job_id_expected := new.id;
    wait_before := old.waits_on;
    wait_now := new.waits_on;
  else
    job_id_expected := new.job_id;
    part_id_expected := new.id;
  end if;
  if new.status = old.status and new.status_event_id is not distinct from old.status_event_id
     and wait_now is not distinct from wait_before then
    return null;
  end if;

  if new.status <> old.status and new.status_event_id is not null
     and (old.status_event_id is null or new.status_event_id > old.status_event_id) then
    select e.xmin into inserted_by
      from os.events e
     where e.id = new.status_event_id and e.type = TG_ARGV[0] || '.' || new.status
       and e.job_id = job_id_expected and e.part_id is not distinct from part_id_expected
       and e.payload ->> 'from' = old.status
       -- The row keeps only the low half of the transaction number, so a wrap could bring back an old event.
       and e.happened_at >= pg_catalog.transaction_timestamp() - '24 hours'::pg_catalog.interval
       and (TG_ARGV[0] <> 'job' or
            (wait_now is null and not (e.payload ? 'on')) or e.payload ->> 'on' = wait_now);
    if found then
      -- xmin has only the low 32 bits. Count forward from our full number to include children even
      -- across a wrap. The other half of the circle is older, never a child of this transaction.
      top_id := pg_catalog.pg_current_xact_id()::pg_catalog.text::pg_catalog.numeric;
      distance := pg_catalog.mod(inserted_by::pg_catalog.text::pg_catalog.numeric
                                 - pg_catalog.mod(top_id, 4294967296) + 4294967296, 4294967296);
      if distance < 2147483648 then
        if pg_catalog.pg_xact_status((top_id + distance)::pg_catalog.text::pg_catalog.xid8) = 'in progress' then
          return null;
        end if;
      end if;
    end if;
  end if;
  raise exception 'os.fn_moved: a change to %.% must name the event of this move in this transaction', TG_TABLE_SCHEMA, TG_TABLE_NAME
    using errcode = 'restrict_violation';
end
$guard$;
revoke all on function os.fn_moved() from public;
comment on function os.fn_moved() is 'guard: a job or part changes status only with the event of that move in this transaction';

create trigger jobs_fixed after update on os.jobs
  for each row execute function os.fn_fixed('id', 'company_id', 'client_id', 'job_type_id', 'book_id', 'came_through', 'giver_id');
alter table os.jobs enable always trigger jobs_fixed;

create trigger jobs_kept before delete or truncate on os.jobs
  for each statement execute function os.fn_keep();
alter table os.jobs enable always trigger jobs_kept;

create trigger jobs_moved after insert or update on os.jobs
  for each row execute function os.fn_moved('job', 'received');
alter table os.jobs enable always trigger jobs_moved;

create trigger parts_fixed after update on os.parts
  for each row execute function os.fn_fixed('id', 'job_id', 'company_id', 'kind', 'origin', 'reason', 'rule', 'mandatory', 'lane', 'seat_role_id');
alter table os.parts enable always trigger parts_fixed;

create trigger parts_kept before delete or truncate on os.parts
  for each statement execute function os.fn_keep();
alter table os.parts enable always trigger parts_kept;

create trigger parts_moved after insert or update on os.parts
  for each row execute function os.fn_moved('part', 'waiting');
alter table os.parts enable always trigger parts_moved;

create trigger part_dependencies_kept before update or delete or truncate on os.part_dependencies
  for each statement execute function os.fn_keep();
alter table os.part_dependencies enable always trigger part_dependencies_kept;

-- A run is the taking of a part. Its number orders the takings even when the clock goes back.
-- A model attempt and a tool call belong to that taking for good. They can still report their
-- own ends after the part has passed to another worker, without touching the new run.
set local role os_owner;

-- Keep a last move from slipping between the check and the change. There is no worker to name
-- for a part already at work under the old law.
lock table os.parts in access exclusive mode;
do $upgrade$
begin
  if exists (select 1 from os.parts p where p.status = 'working') then
    raise exception '0017: a part is still working without a run' using errcode = 'object_not_in_prerequisite_state';
  end if;
end
$upgrade$;

-- Give only the standing rows their first count and cap. The door that opens a part must give both.
alter table os.parts
  add column attempts pg_catalog.int4 not null default 0,
  add column cap pg_catalog.int4 not null default 3,
  add constraint parts_attempts_check check (cap > 0 and attempts between 0 and cap);
alter table os.parts alter column attempts drop default, alter column cap drop default;
create index parts_ready_idx on os.parts (lane) where status = 'ready';

create table os.engines (
  principal_id pg_catalog.uuid primary key references os.principals (id) on delete restrict,
  life         pg_catalog.int8 not null,
  looks        pg_catalog.int8 not null,
  started_at   pg_catalog.timestamptz not null,
  looked_at    pg_catalog.timestamptz not null,
  constraint engines_life_check check (life > 0),
  constraint engines_looks_check check (looks >= 0),
  constraint engines_times_check check (pg_catalog.isfinite(started_at) and pg_catalog.isfinite(looked_at))
);
comment on table os.engines is 'the life of each service that claims and how often it has looked for silent workers';

create trigger engines_fixed after update on os.engines
  for each row execute function os.fn_fixed('principal_id');
alter table os.engines enable always trigger engines_fixed;

create trigger engines_kept before delete or truncate on os.engines
  for each statement execute function os.fn_keep();
alter table os.engines enable always trigger engines_kept;

create table os.runs (
  id           pg_catalog.uuid primary key,
  job_id       pg_catalog.uuid not null,
  part_id      pg_catalog.uuid not null,
  number       pg_catalog.int4 not null,
  agent_id     pg_catalog.uuid,
  opened_by    pg_catalog.uuid not null,
  life         pg_catalog.int8 not null,
  claimed_at   pg_catalog.timestamptz not null,
  renewed_at   pg_catalog.timestamptz not null,
  renewed_look pg_catalog.int8 not null,
  ended_at     pg_catalog.timestamptz,
  outcome      pg_catalog.text,
  constraint runs_part_fkey foreign key (job_id, part_id) references os.parts (job_id, id) on delete restrict,
  constraint runs_agent_fkey foreign key (agent_id) references os.agents (id) on delete restrict,
  constraint runs_opened_by_fkey foreign key (opened_by) references os.engines (principal_id) on delete restrict,
  constraint runs_part_number_key unique (part_id, number),
  constraint runs_number_check check (number > 0),
  constraint runs_life_check check (life > 0),
  constraint runs_look_check check (renewed_look >= 0),
  constraint runs_times_check check (pg_catalog.isfinite(claimed_at) and pg_catalog.isfinite(renewed_at)
    and (ended_at is null or pg_catalog.isfinite(ended_at))),
  constraint runs_outcome_check check ((ended_at is null) = (outcome is null) and
    outcome in ('done', 'failed', 'broken', 'lost', 'outage', 'withdrawn', 'job_ended'))
);
comment on table os.runs is 'one claim of one part, the worker’s last beat and how the work ended';
create unique index runs_one_open_idx on os.runs (part_id) where ended_at is null;

-- The first guard holds the claim and the end itself. The second leaves the last beat and
-- the answer writable up to and including that end, then holds them too.
create trigger runs_fixed after insert or update on os.runs
  for each row execute function os.fn_fixed('id', 'job_id', 'part_id', 'number', 'agent_id', 'opened_by',
    'life', 'claimed_at', 'end=ended_at');
alter table os.runs enable always trigger runs_fixed;

create trigger runs_over_fixed after update on os.runs
  for each row when (old.ended_at is not null) execute function os.fn_fixed('outcome', 'renewed_at', 'renewed_look');
alter table os.runs enable always trigger runs_over_fixed;

create trigger runs_kept before delete or truncate on os.runs
  for each statement execute function os.fn_keep();
alter table os.runs enable always trigger runs_kept;

-- A dependent's event stays in the same job and names the run that caused its move.
-- When a seat opens another job, that job's event can name the same run.
alter table os.events
  add column run_id pg_catalog.uuid,
  add constraint events_run_fkey foreign key (run_id) references os.runs (id) on delete restrict;

create table os.run_attempts (
  id                 pg_catalog.uuid primary key,
  run_id             pg_catalog.uuid not null references os.runs (id) on delete restrict,
  model_id           pg_catalog.uuid not null references os.models (id) on delete restrict,
  replaces_id        pg_catalog.uuid,
  started_at         pg_catalog.timestamptz not null,
  ended_at           pg_catalog.timestamptz,
  outcome            pg_catalog.text,
  failure            pg_catalog.text,
  input_tokens       pg_catalog.int8,
  output_tokens      pg_catalog.int8,
  cache_read_tokens  pg_catalog.int8,
  cache_write_tokens pg_catalog.int8,
  cost               pg_catalog.numeric,
  currency           pg_catalog.text,
  constraint run_attempts_run_id_key unique (run_id, id),
  constraint run_attempts_replaces_fkey foreign key (run_id, replaces_id)
    references os.run_attempts (run_id, id) on delete restrict,
  constraint run_attempts_other_check check (replaces_id <> id),
  constraint run_attempts_times_check check (pg_catalog.isfinite(started_at)
    and (ended_at is null or pg_catalog.isfinite(ended_at))),
  constraint run_attempts_outcome_check check ((ended_at is null) = (outcome is null) and
    outcome in ('answered', 'failed')),
  constraint run_attempts_failure_check check (
    (outcome is not distinct from 'failed') = (failure is not null) and
    failure collate pg_catalog."C" ~ '^[a-z][a-z0-9_]*$' and pg_catalog.length(failure) <= 64),
  constraint run_attempts_tokens_check check (input_tokens >= 0 and output_tokens >= 0
    and cache_read_tokens >= 0 and cache_write_tokens >= 0),
  -- PostgreSQL sorts NaN above infinity. The upper bound excludes both.
  constraint run_attempts_cost_check check ((cost is null) = (currency is null) and
    cost > 0 and cost < 'Infinity'::pg_catalog.numeric and currency collate pg_catalog."C" ~ '^[A-Z]{3}$'),
  constraint run_attempts_spend_check check (ended_at is not null or
    (input_tokens is null and output_tokens is null and cache_read_tokens is null and cache_write_tokens is null
     and cost is null and currency is null))
);
comment on table os.run_attempts is 'one model call in a run, the call it replaces if any, and what it spent where known';

create trigger run_attempts_fixed after insert or update on os.run_attempts
  for each row execute function os.fn_fixed('id', 'run_id', 'model_id', 'replaces_id', 'started_at', 'end=ended_at');
alter table os.run_attempts enable always trigger run_attempts_fixed;

create trigger run_attempts_over_fixed after update on os.run_attempts
  for each row when (old.ended_at is not null) execute function os.fn_fixed('outcome', 'failure', 'input_tokens',
    'output_tokens', 'cache_read_tokens', 'cache_write_tokens', 'cost', 'currency');
alter table os.run_attempts enable always trigger run_attempts_over_fixed;

create trigger run_attempts_kept before delete or truncate on os.run_attempts
  for each statement execute function os.fn_keep();
alter table os.run_attempts enable always trigger run_attempts_kept;

create table os.tool_calls (
  id         pg_catalog.uuid primary key,
  run_id     pg_catalog.uuid not null references os.runs (id) on delete restrict,
  tool_id    pg_catalog.uuid not null references os.tools (id) on delete restrict,
  started_at pg_catalog.timestamptz not null,
  ended_at   pg_catalog.timestamptz,
  outcome    pg_catalog.text,
  failure    pg_catalog.text,
  constraint tool_calls_times_check check (pg_catalog.isfinite(started_at)
    and (ended_at is null or pg_catalog.isfinite(ended_at))),
  constraint tool_calls_outcome_check check ((ended_at is null) = (outcome is null) and
    outcome in ('done', 'refused', 'failed')),
  constraint tool_calls_failure_check check (
    ((outcome is not null and outcome <> 'done') = (failure is not null)) and
    failure collate pg_catalog."C" ~ '^[a-z][a-z0-9_]*$' and pg_catalog.length(failure) <= 64)
);
comment on table os.tool_calls is 'one use of a tool by a run and what became of it';

create trigger tool_calls_fixed after insert or update on os.tool_calls
  for each row execute function os.fn_fixed('id', 'run_id', 'tool_id', 'started_at', 'end=ended_at');
alter table os.tool_calls enable always trigger tool_calls_fixed;

create trigger tool_calls_over_fixed after update on os.tool_calls
  for each row when (old.ended_at is not null) execute function os.fn_fixed('outcome', 'failure');
alter table os.tool_calls enable always trigger tool_calls_over_fixed;

create trigger tool_calls_kept before delete or truncate on os.tool_calls
  for each statement execute function os.fn_keep();
alter table os.tool_calls enable always trigger tool_calls_kept;

-- On an upgrade the functions pass must find no way left to make a move without saying which run acted.
drop function if exists os.fn_event(pg_catalog.text, pg_catalog.uuid, pg_catalog.uuid, pg_catalog.uuid, pg_catalog.uuid, pg_catalog.uuid, pg_catalog.jsonb, pg_catalog.bool);
drop function if exists os.job_transition(pg_catalog.uuid, pg_catalog.text, pg_catalog.uuid, pg_catalog.text);
drop function if exists os.part_transition(pg_catalog.uuid, pg_catalog.text, pg_catalog.uuid);

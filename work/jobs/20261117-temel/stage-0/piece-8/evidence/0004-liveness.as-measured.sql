-- Life at rest (PLAN.md N.1): one row for each thing whose life is shown. A row keeps apart when the thing was last
-- observed and what was observed; both are empty until it is observed, and "unknown" is an observation — one that
-- could not tell. A failure carries its text and nothing else does; readiness is said where the thing has capacity.
-- An id, a login and a failure's text are never empty, and the time of an observation is a moment — never infinity,
-- which no reader could find overdue. Nothing about work stands here: work in flight is read from the runs.
-- A row is born with the thing it shows, in the file that makes that thing: here the three resident processes
-- that have a login. A process is the one kind that has a login, and it has exactly one: the door liveness_beat()
-- (db/functions) finds a session's row by it. The rows are data, not a vocabulary — what was observed is theirs.
-- No role is granted anything on the table: a service login reaches os by name, to call its doors, and no further.
set local role os_owner;
create table os.liveness (
  id          text primary key,
  kind        text not null,
  login       text unique,
  observed_at timestamptz,
  observed    text,
  failure     text,
  readiness   text,
  constraint liveness_id_check check (id <> ''),
  constraint liveness_kind_check
    check (kind in ('process', 'lane', 'channel_link', 'connector', 'tool_server', 'model_door')),
  constraint liveness_login_check check (((kind = 'process') = (login is not null)) and login <> ''),
  constraint liveness_observed_check check (observed in ('answers', 'failed', 'unknown')),
  constraint liveness_observed_at_check check (((observed_at is null) = (observed is null)) and isfinite(observed_at)),
  constraint liveness_failure_check
    check (((observed is not distinct from 'failed') = (failure is not null)) and failure <> ''),
  constraint liveness_readiness_check check (readiness in ('free', 'full'))
);
comment on table os.liveness is 'life at rest: a row for each thing whose life is shown, written through its doors';
insert into os.liveness (id, kind, login) values
  ('engine', 'process', 'os_engine'),
  ('executor', 'process', 'os_executor'),
  ('intake', 'process', 'os_intake');
grant usage on schema os to os_engine, os_executor, os_intake;

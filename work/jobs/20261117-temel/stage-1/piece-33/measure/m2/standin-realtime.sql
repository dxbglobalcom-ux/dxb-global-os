-- Work-round: the bare image has the schema realtime but not realtime.messages / realtime.topic(),
-- which the platform's realtime service makes on its first start. A stand-in with the columns 0005 names.
create table if not exists realtime.messages (
  id uuid not null default gen_random_uuid(), topic text not null, extension text not null,
  payload jsonb, event text, private boolean default false,
  updated_at timestamp not null default now(), inserted_at timestamp not null default now(),
  primary key (id));
alter table realtime.messages enable row level security;
create or replace function realtime.topic() returns text language sql stable
  as $$ select nullif(current_setting('realtime.topic', true), '')::text $$;
alter table realtime.messages owner to postgres;
grant usage on schema realtime to postgres;

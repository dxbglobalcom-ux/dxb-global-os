-- The holding's shape, who works (PLAN.md §2 B, §2 C): the shared org, which is the holding's — no row here carries
-- a company, and every slug is unique in the holding. A department is a cupboard: no row of it stands on a job's
-- path and it has no head and no budget. A tool is one row whatever is given it or needs it; it says its reach —
-- a door's handler, or the machine itself: a shell or a file tool, whoever serves it. A seat role is a kind of seat:
-- what it does, the tools it is given, and whether it is walled or unwalled; an unwalled seat role is given no shell
-- and no file tool — no grant row may pair it with a tool whose reach is the machine. An agent is a worker in one
-- seat, without a persona: its seat role, its home department and its status, which is the one place an agent's
-- status stands. A principal of kind agent stands for one agent's row: this file brings that table and rewrites the
-- rule 0008 left closed; someone outside stays refused until the file that first records an outsider's act.
-- No role is granted anything on these tables: they are reached through doors, and this file brings none.
set local role os_owner;

create table os.departments (
  id   uuid primary key,
  slug text not null unique,
  name text not null,
  constraint departments_slug_check check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  constraint departments_name_check check (name <> '' and name !~ '^[[:space:]]|[[:space:]]$')
);
comment on table os.departments is 'the holding''s cupboards of staff and of what they know: no head, no budget, nothing on a job''s path';

-- Two populations in one table: a door's tool, whose slug is the name its handler is registered under and a seat
-- calls it by; and a tool of the session runtime's own — a shell, a file tool — under a slug the runner maps to the
-- runtime's name. The reach is said by effect: `machine` is a shell or a file tool, whoever serves it.
create table os.tools (
  id    uuid primary key,
  slug  text not null unique,
  reach text not null,
  constraint tools_id_reach_key unique (id, reach),
  constraint tools_slug_check check (slug ~ '^[a-z][a-z0-9]*(_[a-z0-9]+)*$'),
  constraint tools_reach_check check (reach in ('door', 'machine'))
);
comment on table os.tools is 'one row per tool, whoever is given it and whatever names it as a need, with its reach: a door''s handler, or the machine itself — a shell or a file tool';

create table os.seat_roles (
  id   uuid primary key,
  slug text not null unique,
  name text not null,
  does text not null,
  wall text not null,
  constraint seat_roles_id_wall_key unique (id, wall),
  constraint seat_roles_slug_check check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  constraint seat_roles_name_check check (name <> '' and name !~ '^[[:space:]]|[[:space:]]$'),
  constraint seat_roles_does_check check (does <> '' and does !~ '^[[:space:]]|[[:space:]]$'),
  constraint seat_roles_wall_check check (wall in ('walled', 'unwalled'))
);
comment on table os.seat_roles is 'the kinds of seat: what a seat of this role does, and whether it is walled — an unwalled seat role is given no shell and no file tool';

-- The tools a seat role is given. The row carries the role's wall and the tool's reach under the two keys, so that
-- what it says of them is what their own rows say, and at the end of every statement no row pairs an unwalled seat
-- role with a tool whose reach is the machine.
create table os.seat_role_tools (
  seat_role_id   uuid not null,
  seat_role_wall text not null,
  tool_id        uuid not null,
  tool_reach     text not null,
  constraint seat_role_tools_pkey primary key (seat_role_id, tool_id),
  constraint seat_role_tools_seat_role_fkey foreign key (seat_role_id, seat_role_wall) references os.seat_roles (id, wall),
  constraint seat_role_tools_tool_fkey foreign key (tool_id, tool_reach) references os.tools (id, reach),
  constraint seat_role_tools_wall_check check (seat_role_wall = 'walled' or tool_reach = 'door')
);
comment on table os.seat_role_tools is 'the tools a seat role is given: a row is the grant, and no row pairs an unwalled seat role with a tool whose reach is the machine';

create table os.agents (
  id                 uuid primary key,
  slug               text not null unique,
  name               text not null,
  seat_role_id       uuid not null references os.seat_roles (id),
  home_department_id uuid not null references os.departments (id),
  status             text not null,
  constraint agents_id_seat_role_key unique (id, seat_role_id),
  constraint agents_slug_check check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  constraint agents_name_check check (name <> '' and name !~ '^[[:space:]]|[[:space:]]$'),
  constraint agents_status_check check (status in ('active', 'suspended', 'archived'))
);
comment on table os.agents is 'the workers: an agent in one seat, with its seat role, its home department and its status — no persona';

-- 0008 refused a principal of kind agent until this table stood. Such a row now stands for exactly one agent, and an
-- agent has at most one; a human and a service name none. Someone outside is still refused.
alter table os.principals add column agent_id uuid;
alter table os.principals add constraint principals_agent_id_key unique (agent_id);
alter table os.principals add constraint principals_agent_id_fkey foreign key (agent_id) references os.agents (id);
alter table os.principals drop constraint principals_stands_for_check;
alter table os.principals add constraint principals_stands_for_check check (
  case kind
    when 'service' then login is not null and sign_in is null and agent_id is null
    when 'human' then login is null and agent_id is null
    when 'agent' then agent_id is not null and login is null and sign_in is null
    else false
  end);

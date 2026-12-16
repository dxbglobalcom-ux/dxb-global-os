// Pieces 20–23 §5 M. A second connection cannot see an uncommitted row. On the bench's superuser connection alone
// the owner plants the kept rows and the same transaction reads them under each identity. No grant changes and
// no keeper is disabled. The auditor also reads every relation over its own TCP connection in cases/it-reads.ts.
import { AUDITOR } from "./the-lists.ts";
import { JOB_PARENTS } from "./the-rows.ts";

const JOB = "a0d0a0d0-0000-4000-8000-000000000041";
const FIRST = "a0d0a0d0-0000-4000-8000-000000000042";
const SECOND = "a0d0a0d0-0000-4000-8000-000000000043";
const ENGINE = "00000000-0000-4000-8000-000000000011";
const RUN = "a0d0a0d0-0000-4000-8000-000000000044";
const ATTEMPT = "a0d0a0d0-0000-4000-8000-000000000045";
const CALL = "a0d0a0d0-0000-4000-8000-000000000046";
const PROPOSAL = "a0d0a0d0-0000-4000-8000-000000000049";
const CEO = "00000000-0000-4000-8000-000000000001";
const WORD = "aud.planted";
const ALERT = "a0d0a0d0-0000-4000-8000-000000000031";

// Each kept table's count and the rows the plant owns by key. The event's generated number is read through its alert.
const COUNTS = `
  select session_user, current_user, current_setting('is_superuser'),
         (select count(*) from os.jobs),
         (select count(*) from os.parts),
         (select count(*) from os.part_dependencies),
         (select count(*) from os.events),
         (select count(*) from os.alerts),
         (select count(*) from os.engines),
         (select count(*) from os.runs),
         (select count(*) from os.run_attempts),
         (select count(*) from os.tool_calls),
         (select count(*) from os.desk_entries),
         (select count(*) from os.desk_inputs),
         (select count(*) from os.desk_reads),
         (select count(*) from os.memory_proposals),
         (select count(*) from os.memory_decisions),
         (select count(*) from os.memory_entries),
         (select count(*) from os.memory_reads),
         (select count(*) from os.jobs where id = '${JOB}'),
         (select count(*) from os.parts where id in ('${FIRST}', '${SECOND}')),
         (select count(*) from os.part_dependencies where part_id = '${SECOND}' and needs_id = '${FIRST}'),
         (select count(*) from os.event_types where slug = '${WORD}'),
         (select count(*) from os.events where type = '${WORD}' and run_id = '${RUN}' and id = (select event_id from os.alerts where id = '${ALERT}')),
         (select count(*) from os.alerts where id = '${ALERT}'),
         (select count(*) from os.engines where principal_id = '${ENGINE}'),
         (select count(*) from os.runs where id = '${RUN}' and part_id = '${FIRST}' and opened_by = '${ENGINE}'),
         (select count(*) from os.run_attempts where id = '${ATTEMPT}' and run_id = '${RUN}'),
         (select count(*) from os.tool_calls where id = '${CALL}' and run_id = '${RUN}'),
         (select count(*) from os.desk_entries where job_id = '${JOB}' and number in (1, 2)),
         (select count(*) from os.desk_inputs where job_id = '${JOB}' and spec = 2 and number = 1 and entry = 1),
         (select count(*) from os.desk_reads where job_id = '${JOB}' and part_id = '${FIRST}' and run_id = '${RUN}' and entry = 1),
         (select count(*) from os.memory_proposals where id = '${PROPOSAL}' and run_id = '${RUN}' and evidence = 1 and not front and replaces = 0),
         (select count(*) from os.memory_decisions where proposal_id = '${PROPOSAL}' and accepted and decided_by = '${CEO}'),
         (select count(*) from os.memory_entries where proposal_id = '${PROPOSAL}' and version = 1 and scope_id = '${JOB_PARENTS.client}'),
         (select count(*) from os.memory_reads where run_id = '${RUN}' and proposal_id = '${PROPOSAL}' and what = 'entry');`;

export const READ_THE_KEPT_ROWS = [
  `
  begin;
  set local role os_owner;
  insert into os.jobs (id, company_id, client_id, job_type_id, book_id, came_through, giver_id, owner_id, value_tier, priority, status)
    values ('${JOB}', '${JOB_PARENTS.company}', '${JOB_PARENTS.client}', '${JOB_PARENTS.jobType}', '${JOB_PARENTS.book}', 'client',
            '${JOB_PARENTS.principal}', '${JOB_PARENTS.principal}', 'normal', 1, 'received');
  insert into os.parts (id, job_id, company_id, kind, origin, mandatory, lane, seat_role_id, agent_id, status, attempts, cap)
    select id, '${JOB}', '${JOB_PARENTS.company}', 'work', 'own', true, 'seat', '${JOB_PARENTS.seatRole}', '${JOB_PARENTS.agent}', 'waiting', 0, 3
      from (values ('${FIRST}'::uuid), ('${SECOND}'::uuid)) as pair(id);
  insert into os.part_dependencies (part_id, needs_id, job_id) values ('${SECOND}', '${FIRST}', '${JOB}');
  insert into os.engines (principal_id, life, looks, started_at, looked_at)
    values ('${ENGINE}', 1, 0, now(), now());
  insert into os.runs (id, job_id, part_id, number, agent_id, opened_by, life, claimed_at, renewed_at, renewed_look, ended_at, outcome)
    values ('${RUN}', '${JOB}', '${FIRST}', 1, '${JOB_PARENTS.agent}', '${ENGINE}', 1, now(), now(), 0, now(), 'outage');
  insert into os.run_attempts (id, run_id, model_id, started_at)
    values ('${ATTEMPT}', '${RUN}', '${JOB_PARENTS.model}', now());
  insert into os.tool_calls (id, run_id, tool_id, started_at)
    values ('${CALL}', '${RUN}', '${JOB_PARENTS.tool}', now());
  insert into os.desk_entries (job_id, number, request_id, kind, part_id, actor_id, closes, headline, body, written_at)
    values ('${JOB}', 1, 'a0d0a0d0-0000-4000-8000-000000000047', 'brief', null, '${JOB_PARENTS.principal}', false, 'Brief', 'Check the reading.', now()),
           ('${JOB}', 2, 'a0d0a0d0-0000-4000-8000-000000000048', 'spec', '${FIRST}', '${JOB_PARENTS.principal}', false, 'Spec', 'Read the brief.', now());
  insert into os.desk_inputs (job_id, spec, number, entry, why)
    values ('${JOB}', 2, 1, 1, 'Check the original request.');
  insert into os.desk_reads (job_id, part_id, run_id, what, desk_at, entries, characters, entry, read_at)
    values ('${JOB}', '${FIRST}', '${RUN}', 'entry', 2, 1, 103, 1, now());
  insert into os.memory_proposals (id, job_id, part_id, run_id, request_id, proposed_by, company_id, client_id,
                                   kind, front, key, base, replaces, withdraws, headline, origin, evidence, proposed_at)
    values ('${PROPOSAL}', '${JOB}', '${FIRST}', '${RUN}', 'a0d0a0d0-0000-4000-8000-000000000050',
            '${JOB_PARENTS.principal}', '${JOB_PARENTS.company}', '${JOB_PARENTS.client}',
            'client-fact', false, 'format', 0, 0, false, 'Use plain text', 'inside', 1, now());
  insert into os.memory_decisions (proposal_id, proposed_by, accepted, decided_by, decided_at)
    values ('${PROPOSAL}', '${JOB_PARENTS.principal}', true, '${CEO}', now());
  insert into os.memory_entries (proposal_id, accepted, company_id, client_id, kind, key, base, version)
    values ('${PROPOSAL}', true, '${JOB_PARENTS.company}', '${JOB_PARENTS.client}', 'client-fact', 'format', 0, 1);
  set constraints os.memory_decisions_entry_fkey immediate;
  insert into os.memory_reads (job_id, part_id, run_id, what, proposal_id, entries, characters, read_at)
    values ('${JOB}', '${FIRST}', '${RUN}', 'entry', '${PROPOSAL}', 1, 14, now());
  insert into os.event_types (slug) values ('${WORD}');
  insert into os.events (type, actor_id, company_id, client_id, job_id, part_id, run_id, payload)
    values ('${WORD}', '${JOB_PARENTS.principal}', '${JOB_PARENTS.company}', '${JOB_PARENTS.client}', '${JOB}', '${SECOND}', '${RUN}', '{}');
  insert into os.alerts (id, event_id) select '${ALERT}', e.id from os.events e where e.type = '${WORD}';
  reset role;`,
  COUNTS,
  `set local session authorization ${AUDITOR}`,
  COUNTS,
  "rollback",
  COUNTS,
] as const;

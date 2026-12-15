// Piece 20 §5 M. A second connection cannot see an uncommitted row. On the bench's superuser connection alone
// the owner plants the kept rows and the same transaction reads them under each identity. No grant changes and
// no keeper is disabled. The auditor also reads every relation over its own TCP connection in cases/it-reads.ts.
import { AUDITOR } from "./the-lists.ts";
import { JOB_PARENTS } from "./the-rows.ts";

const JOB = "a0d0a0d0-0000-4000-8000-000000000041";
const FIRST = "a0d0a0d0-0000-4000-8000-000000000042";
const SECOND = "a0d0a0d0-0000-4000-8000-000000000043";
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
         (select count(*) from os.jobs where id = '${JOB}'),
         (select count(*) from os.parts where id in ('${FIRST}', '${SECOND}')),
         (select count(*) from os.part_dependencies where part_id = '${SECOND}' and needs_id = '${FIRST}'),
         (select count(*) from os.event_types where slug = '${WORD}'),
         (select count(*) from os.events where type = '${WORD}' and id = (select event_id from os.alerts where id = '${ALERT}')),
         (select count(*) from os.alerts where id = '${ALERT}');`;

export const READ_THE_KEPT_ROWS = [
  `
  begin;
  set local role os_owner;
  insert into os.jobs (id, company_id, client_id, job_type_id, book_id, came_through, giver_id, owner_id, value_tier, priority, status)
    values ('${JOB}', '${JOB_PARENTS.company}', '${JOB_PARENTS.client}', '${JOB_PARENTS.jobType}', '${JOB_PARENTS.book}', 'client',
            '${JOB_PARENTS.principal}', '${JOB_PARENTS.principal}', 'normal', 1, 'received');
  insert into os.parts (id, job_id, company_id, kind, origin, mandatory, lane, seat_role_id, agent_id, status)
    select id, '${JOB}', '${JOB_PARENTS.company}', 'work', 'own', true, 'seat', '${JOB_PARENTS.seatRole}', '${JOB_PARENTS.agent}', 'waiting'
      from (values ('${FIRST}'::uuid), ('${SECOND}'::uuid)) as pair(id);
  insert into os.part_dependencies (part_id, needs_id, job_id) values ('${SECOND}', '${FIRST}', '${JOB}');
  insert into os.event_types (slug) values ('${WORD}');
  insert into os.events (type, actor_id, company_id, client_id, job_id, part_id, payload)
    values ('${WORD}', '${JOB_PARENTS.principal}', '${JOB_PARENTS.company}', '${JOB_PARENTS.client}', '${JOB}', '${SECOND}', '{}');
  insert into os.alerts (id, event_id) select '${ALERT}', e.id from os.events e where e.type = '${WORD}';
  reset role;`,
  COUNTS,
  `set local session authorization ${AUDITOR}`,
  COUNTS,
  "rollback",
  COUNTS,
] as const;

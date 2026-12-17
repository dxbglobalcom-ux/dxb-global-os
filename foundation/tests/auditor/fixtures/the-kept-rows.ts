// Pieces 20–25 §5 M. A second connection cannot see an uncommitted row. On the bench's superuser connection alone
// the owner plants the kept rows and the same transaction reads them under each identity. No grant changes and
// no keeper is disabled. The auditor also reads every relation over its own TCP connection in cases/it-reads.ts.
import { AUDITOR } from "./the-lists.ts";
import { JOB_PARENTS } from "./the-rows.ts";

const BOOK = "a0d0a0d0-0000-4000-8000-000000000051";
const GIVER = "a0d0a0d0-0000-4000-8000-000000000052";
const DEAL = "a0d0a0d0-0000-4000-8000-000000000053";
const SOURCE = "a0d0a0d0-0000-4000-8000-000000000054";
const RULING = "a0d0a0d0-0000-4000-8000-000000000055";
const QUESTION = "a0d0a0d0-0000-4000-8000-000000000056";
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
         (select count(*) from os.book_tools),
         (select count(*) from os.deals),
         (select count(*) from os.message_sources),
         (select count(*) from os.job_births),
         (select count(*) from os.job_type_parts),
         (select count(*) from os.job_type_part_needs),
         (select count(*) from os.rulings),
         (select count(*) from os.ruling_terms),
         (select count(*) from os.screenings),
         (select count(*) from os.screening_rulings),
         (select count(*) from os.screening_answers),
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
         (select count(*) from os.memory_reads where run_id = '${RUN}' and proposal_id = '${PROPOSAL}' and what = 'entry'),
         (select count(*) from os.books where id = '${BOOK}' and version = 2),
         (select count(*) from os.principals where id = '${GIVER}' and contact_id = '${JOB_PARENTS.contact}'),
         (select count(*) from os.book_tools where book_id = '${BOOK}' and seat_role_id = '${JOB_PARENTS.seatRole}' and tool_id = '${JOB_PARENTS.tool}'),
         (select count(*) from os.deals where id = '${DEAL}' and client_id = '${JOB_PARENTS.client}'),
         (select count(*) from os.message_sources where id = '${SOURCE}' and channel_id = '${JOB_PARENTS.channel}'),
         (select count(*) from os.job_births where job_id = '${JOB}' and deal_id = '${DEAL}' and turn = 1 and source_id = '${SOURCE}' and giver_id = '${GIVER}'),
         (select count(*) from os.job_type_parts where job_type_id = '${JOB_PARENTS.jobType}' and place in (1, 2)),
         (select count(*) from os.job_type_part_needs where job_type_id = '${JOB_PARENTS.jobType}' and place = 2 and needs_place = 1),
         (select count(*) from os.rulings where id = '${RULING}' and version = 1 and not refuses and written_by = '${CEO}'),
         (select count(*) from os.ruling_terms where ruling_id = '${RULING}' and number = 1 and phrase = 'zorblat' and match = 'word'),
         (select count(*) from os.screenings where id = '${QUESTION}' and answer = 'asked' and job_id = '${JOB}'
            and part_id = '${FIRST}' and run_id = '${RUN}'
            and screened_by = (select id from os.principals where agent_id = '${JOB_PARENTS.agent}')
            and about = 'Ziv torva' and quote is null
            and ruling_at = (select number from os.rulings where id = '${RULING}')),
         (select count(*) from os.screening_rulings where screening_id = '${QUESTION}' and ruling_id = '${RULING}' and named and term = 1),
         (select count(*) from os.screening_answers where screening_id = '${QUESTION}' and allowed and decided_by = '${CEO}');`;

export const READ_THE_KEPT_ROWS = [
  `
  begin;
  set local role os_owner;
  insert into os.books (id, job_type_id, version, path, hash)
    values ('${BOOK}', '${JOB_PARENTS.jobType}', 2, 'aud/signed.md', repeat('b', 64));
  insert into os.book_tools (book_id, seat_role_id, tool_id)
    values ('${BOOK}', '${JOB_PARENTS.seatRole}', '${JOB_PARENTS.tool}');
  insert into os.job_type_parts (job_type_id, place, kind, origin, mandatory, lane, cap, headline, body)
    values ('${JOB_PARENTS.jobType}', 1, 'work', 'own', true, 'seat', 3, 'First', 'Read the brief.'),
           ('${JOB_PARENTS.jobType}', 2, 'work', 'own', true, 'seat', 3, 'Second', 'Answer the brief.');
  insert into os.job_type_part_needs (job_type_id, place, needs_place) values ('${JOB_PARENTS.jobType}', 2, 1);
  insert into os.principals (id, kind, contact_id) values ('${GIVER}', 'external', '${JOB_PARENTS.contact}');
  insert into os.deals (id, company_id, client_id, job_type_id, output, done, measure, value_tier, signed_at)
    values ('${DEAL}', '${JOB_PARENTS.company}', '${JOB_PARENTS.client}', '${JOB_PARENTS.jobType}',
            'Reply', 'Every question answered', 'Compare with brief', 'normal', now());
  insert into os.message_sources (id, channel_id, name) values ('${SOURCE}', '${JOB_PARENTS.channel}', 'account');
  insert into os.rulings (id, key, base, version, withdraws, covers, reach, refuses, written_by, written_at)
    values ('${RULING}', 'aud-invented', 0, 1, false, 'A test ruling', 'client', false, '${CEO}', now());
  insert into os.ruling_terms (ruling_id, number, phrase, match)
    values ('${RULING}', 1, 'zorblat', 'word');
  insert into os.jobs (id, company_id, client_id, job_type_id, book_id, came_through, giver_id, owner_id, value_tier, priority, status)
    values ('${JOB}', '${JOB_PARENTS.company}', '${JOB_PARENTS.client}', '${JOB_PARENTS.jobType}', '${BOOK}', 'client',
            '${GIVER}', '${JOB_PARENTS.principal}', 'normal', 1, 'received');
  insert into os.job_births (job_id, company_id, client_id, came_through, giver_id, job_type_id, deal_id, turn,
                             source_id, use_id, channel_id, authority_id, contact_id, party_id, source_key, digest, said_at, born_at)
    values ('${JOB}', '${JOB_PARENTS.company}', '${JOB_PARENTS.client}', 'client', '${GIVER}', '${JOB_PARENTS.jobType}', '${DEAL}', 1,
            '${SOURCE}', '${JOB_PARENTS.use}', '${JOB_PARENTS.channel}', '${JOB_PARENTS.authority}', '${JOB_PARENTS.contact}',
            '${JOB_PARENTS.party}', 'aud-planted', repeat('a', 64), now(), now());
  insert into os.parts (id, job_id, company_id, kind, origin, rule, mandatory, lane, seat_role_id, agent_id, status, attempts, cap)
    select id, '${JOB}', '${JOB_PARENTS.company}', kind, origin, rule, true, 'seat',
           '${JOB_PARENTS.seatRole}', '${JOB_PARENTS.agent}', 'waiting', 0, 3
      from (values ('${FIRST}'::uuid, 'check', 'class', 'halal.screen'),
                   ('${SECOND}'::uuid, 'work', 'own', null)) as pair(id, kind, origin, rule);
  insert into os.part_dependencies (part_id, needs_id, job_id) values ('${SECOND}', '${FIRST}', '${JOB}');
  insert into os.engines (principal_id, life, looks, started_at, looked_at)
    values ('${ENGINE}', 1, 0, now(), now());
  insert into os.runs (id, job_id, part_id, number, agent_id, opened_by, life, claimed_at, renewed_at, renewed_look, ended_at, outcome)
    values ('${RUN}', '${JOB}', '${FIRST}', 1, '${JOB_PARENTS.agent}', '${ENGINE}', 1, now(), now(), 0, now(), 'outage');
  insert into os.principals (id, kind, agent_id) values (gen_random_uuid(), 'agent', '${JOB_PARENTS.agent}');
  insert into os.screenings (id, answer, ruling_at, job_id, part_id, run_id, about, screened_by, screened_at)
    select '${QUESTION}', 'asked', number, '${JOB}', '${FIRST}', '${RUN}', 'Ziv torva',
           (select id from os.principals where agent_id = '${JOB_PARENTS.agent}'), now()
      from os.rulings where id = '${RULING}';
  insert into os.screening_rulings (screening_id, ruling_id, answer, named, term)
    values ('${QUESTION}', '${RULING}', 'asked', true, 1);
  insert into os.screening_answers (screening_id, asked, allowed, decided_by, decided_at)
    values ('${QUESTION}', 'asked', true, '${CEO}', now());
  insert into os.run_attempts (id, run_id, model_id, started_at)
    values ('${ATTEMPT}', '${RUN}', '${JOB_PARENTS.model}', now());
  insert into os.tool_calls (id, run_id, tool_id, started_at)
    values ('${CALL}', '${RUN}', '${JOB_PARENTS.tool}', now());
  insert into os.desk_entries (job_id, number, request_id, kind, part_id, actor_id, closes, headline, body, written_at)
    values ('${JOB}', 1, 'a0d0a0d0-0000-4000-8000-000000000047', 'brief', null, '${JOB_PARENTS.principal}', false, 'Brief', 'Check zorblat.', now()),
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

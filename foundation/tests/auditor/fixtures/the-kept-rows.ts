// Pieces 20–27 §5 M. A second connection cannot see an uncommitted row. On the bench's superuser connection alone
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
const CHECK_PART = "a0d0a0d0-0000-4000-8000-000000000057";
const CHOICE_PART = "a0d0a0d0-0000-4000-8000-000000000058";
const APPROVAL_PART = "a0d0a0d0-0000-4000-8000-000000000059";
const MAKE_RUN = "a0d0a0d0-0000-4000-8000-000000000060";
const CHECK_RUN = "a0d0a0d0-0000-4000-8000-000000000061";
const CHOICE_RUN = "a0d0a0d0-0000-4000-8000-000000000062";
const APPROVAL_RUN = "a0d0a0d0-0000-4000-8000-000000000063";
const CHOICE = "a0d0a0d0-0000-4000-8000-000000000064";
const APPROVAL = "a0d0a0d0-0000-4000-8000-000000000065";
const VERDICT = "a0d0a0d0-0000-4000-8000-000000000066";
const SCREEN_RUN = "a0d0a0d0-0000-4000-8000-000000000067";
const VOID_RUN = "a0d0a0d0-0000-4000-8000-000000000068";
const SAMPLE_RUN = "a0d0a0d0-0000-4000-8000-000000000069";
const DELIVERY = "a0d0a0d0-0000-4000-8000-000000000070";
const VOID = "a0d0a0d0-0000-4000-8000-000000000071";
const SENDING = "a0d0a0d0-0000-4000-8000-000000000072";
const PROFILE = "a0d0a0d0-0000-4000-8000-000000000073";
const CORRECTION = "a0d0a0d0-0000-4000-8000-000000000074";
const CASE = "a0d0a0d0-0000-4000-8000-000000000075";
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
         (select count(*) from os.artifacts),
         (select count(*) from os.artifact_checks),
         (select count(*) from os.asks),
         (select count(*) from os.ask_versions),
         (select count(*) from os.choices),
         (select count(*) from os.approvals),
         (select count(*) from os.verdicts),
         (select count(*) from os.jobs where id = '${JOB}'),
         (select count(*) from os.parts where id in ('${FIRST}', '${SECOND}')),
         (select count(*) from os.part_dependencies where part_id = '${SECOND}' and needs_id = '${FIRST}'),
         (select count(*) from os.event_types where slug = '${WORD}'),
         (select count(*) from os.events where type = '${WORD}' and run_id = '${RUN}' and id = (select event_id from os.alerts where id = '${ALERT}')),
         (select count(*) from os.alerts where id = '${ALERT}'),
         (select count(*) from os.engines where principal_id = '${ENGINE}'),
         (select count(*) from os.runs where id = '${RUN}' and part_id = '${FIRST}' and opened_by = '${ENGINE}'),
         (select count(*) from os.run_attempts where id = '${ATTEMPT}' and run_id = '${RUN}'),
         (select count(*) from os.tool_calls where id = '${CALL}' and run_id = '${RUN}' and job_id = '${JOB}' and artifact = 2),
         (select count(*) from os.desk_entries where job_id = '${JOB}' and number in (1, 2)),
         (select count(*) from os.desk_inputs where job_id = '${JOB}' and spec = 2 and number = 1 and entry = 1 and artifact is null),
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
         (select count(*) from os.screening_answers where screening_id = '${QUESTION}' and allowed and decided_by = '${CEO}'),
         (select count(*) from os.desk_inputs where job_id = '${JOB}' and spec = 2 and number = 2 and entry is null and artifact = 2),
         (select count(*) from os.artifacts where job_id = '${JOB}' and number in (1, 2) and run_id = '${MAKE_RUN}'),
         (select count(*) from os.artifact_checks where job_id = '${JOB}' and artifact = 2 and run_id = '${CHECK_RUN}' and passed),
         (select count(*) from os.asks where job_id = '${JOB}' and id in ('${CHOICE}', '${APPROVAL}')),
         (select count(*) from os.ask_versions where job_id = '${JOB}' and ((ask_id = '${CHOICE}' and place = artifact) or (ask_id = '${APPROVAL}' and artifact = 2 and place = 1))),
         (select count(*) from os.choices where ask_id = '${CHOICE}' and picked = 2 and decided_by = '${CEO}'),
         (select count(*) from os.approvals where ask_id = '${APPROVAL}' and artifact = 2 and deal_id = '${DEAL}' and approved and given_by = '${GIVER}'),
         (select count(*) from os.verdicts where request_id = '${VERDICT}' and job_id = '${JOB}' and artifact = 2 and given_by = '${CEO}'),
         (select count(*) from os.delivery_accounts),
         (select count(*) from os.delivery_faults),
         (select count(*) from os.delivery_reads),
         (select count(*) from os.action_requests),
         (select count(*) from os.action_voids),
         (select count(*) from os.releases),
         (select count(*) from os.outbox),
         (select count(*) from os.delivery_receipts),
         (select count(*) from os.reply_holds),
         (select count(*) from os.reply_dispositions),
         (select count(*) from os.job_corrections),
         (select count(*) from os.correction_returns),
         (select count(*) from os.correction_inputs),
         (select count(*) from os.completion_profiles),
         (select count(*) from os.commission_terms),
         (select count(*) from os.job_completion_terms),
         (select count(*) from os.program_cases),
         (select count(*) from os.program_inputs),
         (select count(*) from os.program_executions),
         (select count(*) from os.job_completions),
         (select count(*) from os.delivery_accounts where owner_id = '${JOB_PARENTS.principal}'),
         (select count(*) from os.delivery_faults where run_id = '${CHECK_RUN}'),
         (select count(*) from os.delivery_reads where run_id = '${SCREEN_RUN}'),
         (select count(*) from os.action_requests where id in ('${VOID}', '${SENDING}')),
         (select count(*) from os.action_voids where request_id = '${VOID}'),
         (select count(*) from os.releases where request_id = '${SENDING}' and approved),
         (select count(*) from os.outbox where release_id = '${SENDING}'),
         (select count(*) from os.delivery_receipts where request_id = '${SENDING}'),
         (select count(*) from os.reply_holds where ask_id = '${APPROVAL}'),
         (select count(*) from os.reply_dispositions where source_id = '${SOURCE}' and kind = 'correction'),
         (select count(*) from os.job_corrections where id = '${CORRECTION}'),
         (select count(*) from os.correction_returns where correction_id = '${CORRECTION}'),
         (select count(*) from os.correction_inputs where correction_id = '${CORRECTION}'),
         (select count(*) from os.completion_profiles where id = '${PROFILE}'),
         (select count(*) from os.commission_terms where deal_id = '${DEAL}'),
         (select count(*) from os.job_completion_terms where profile_id = '${PROFILE}'),
         (select count(*) from os.program_cases where id = '${CASE}'),
         (select count(*) from os.program_inputs where case_id = '${CASE}'),
         (select count(*) from os.program_executions where call_id = '${CALL}' and matched),
         (select count(*) from os.job_completions where sending = '${SENDING}' and check_call = '${CALL}');`;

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
                   ('${SECOND}'::uuid, 'work', 'own', null),
                   ('${CHECK_PART}'::uuid, 'check', 'own', null),
                   ('${CHOICE_PART}'::uuid, 'work', 'class', 'ceo.choice'),
                   ('${APPROVAL_PART}'::uuid, 'work', 'class', 'client.approval')) as pair(id, kind, origin, rule);
  insert into os.part_dependencies (part_id, needs_id, job_id) values ('${SECOND}', '${FIRST}', '${JOB}');
  insert into os.engines (principal_id, life, looks, started_at, looked_at)
    values ('${ENGINE}', 1, 0, now(), now());
  insert into os.runs (id, job_id, part_id, number, agent_id, opened_by, life, claimed_at, renewed_at, renewed_look, ended_at, outcome)
    values ('${RUN}', '${JOB}', '${FIRST}', 1, '${JOB_PARENTS.agent}', '${ENGINE}', 1, now(), now(), 0, now(), 'outage');
  insert into os.principals (id, kind, agent_id) values (gen_random_uuid(), 'agent', '${JOB_PARENTS.agent}');
  insert into os.screenings (id, subject, answer, ruling_at, job_id, part_id, run_id, about, screened_by, screened_at)
    select '${QUESTION}', 'order', 'asked', number, '${JOB}', '${FIRST}', '${RUN}', 'Ziv torva',
           (select id from os.principals where agent_id = '${JOB_PARENTS.agent}'), now()
      from os.rulings where id = '${RULING}';
  insert into os.screening_rulings (screening_id, ruling_id, answer, named, term)
    values ('${QUESTION}', '${RULING}', 'asked', true, 1);
  insert into os.screening_answers (screening_id, asked, allowed, decided_by, decided_at)
    values ('${QUESTION}', 'asked', true, '${CEO}', now());
  insert into os.run_attempts (id, run_id, model_id, started_at)
    values ('${ATTEMPT}', '${RUN}', '${JOB_PARENTS.model}', now());
  -- Exercise the table keys and the visibility of both kinds of answer in this one transaction.
  insert into os.runs (id, job_id, part_id, number, agent_id, opened_by, life, claimed_at, renewed_at, renewed_look, ended_at, outcome)
    select id, '${JOB}', part, 1, '${JOB_PARENTS.agent}', '${ENGINE}', 1, now(), now(), 0, now(), 'done'
      from (values ('${MAKE_RUN}'::uuid, '${SECOND}'::uuid),
                   ('${CHECK_RUN}'::uuid, '${CHECK_PART}'::uuid),
                   ('${CHOICE_RUN}'::uuid, '${CHOICE_PART}'::uuid),
                   ('${APPROVAL_RUN}'::uuid, '${APPROVAL_PART}'::uuid)) as claims(id, part);
  insert into os.artifacts (job_id, number, name, base, version, about, files, hash, part_id, run_id, made_by, made_at)
    select '${JOB}', n, label, 0, 1, label, files, encode(sha256(convert_to(files, 'UTF8')), 'hex'),
           '${SECOND}', '${MAKE_RUN}', '${JOB_PARENTS.principal}', now()
      from (values (1, 'draft'), (2, 'final')) as designs(n, label)
      cross join lateral (select 'artifact 1' || chr(10) || 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855 0 ' || label || chr(10) as files) as manifest;
  insert into os.artifact_checks (job_id, artifact, part_id, run_id, passed, checked_by, checked_at)
    select '${JOB}', 2, '${CHECK_PART}', '${CHECK_RUN}', true, id, now() from os.principals where agent_id = '${JOB_PARENTS.agent}';
  insert into os.verdicts (request_id, job_id, artifact, level, words, given_by, given_at)
    values ('${VERDICT}', '${JOB}', 2, 'praised', 'Clear.', '${CEO}', now());
  insert into os.tool_calls (id, run_id, tool_id, started_at, job_id, artifact)
    values ('${CALL}', '${RUN}', '${JOB_PARENTS.tool}', now(), '${JOB}', 2);
  insert into os.desk_entries (job_id, number, request_id, kind, part_id, actor_id, closes, headline, body, written_at)
    values ('${JOB}', 1, 'a0d0a0d0-0000-4000-8000-000000000047', 'brief', null, '${JOB_PARENTS.principal}', false, 'Brief', 'Check zorblat.', now()),
           ('${JOB}', 2, 'a0d0a0d0-0000-4000-8000-000000000048', 'spec', '${FIRST}', '${JOB_PARENTS.principal}', false, 'Spec', 'Read the brief.', now());
  insert into os.desk_inputs (job_id, spec, number, entry, why)
    values ('${JOB}', 2, 1, 1, 'Check the original request.');
  insert into os.desk_inputs (job_id, spec, number, artifact, why)
    values ('${JOB}', 2, 2, 2, 'Check the chosen version.');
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

  -- These are visibility probes. The approval's sending has a full set of keys.
  insert into os.delivery_accounts (company_id, client_id, owner_id, seat_role_id)
    values ('${JOB_PARENTS.company}', '${JOB_PARENTS.client}', '${JOB_PARENTS.principal}', '${JOB_PARENTS.seatRole}');
  insert into os.runs (id, job_id, part_id, number, agent_id, opened_by, life, claimed_at, renewed_at, renewed_look, ended_at, outcome)
    select id, '${JOB}', part, n, '${JOB_PARENTS.agent}', '${ENGINE}', 1, now(), now(), 0, now(), outcome
      from (values ('${SCREEN_RUN}'::uuid, '${CHECK_PART}'::uuid, 2, 'done'),
                   ('${VOID_RUN}'::uuid, '${APPROVAL_PART}'::uuid, 2, 'paused'),
                   ('${SAMPLE_RUN}'::uuid, '${APPROVAL_PART}'::uuid, 3, 'paused')) as readings(id, part, n, outcome);
  insert into os.delivery_faults (run_id, job_id, part_id, artifact, manifest_hash, reason, actor_id, reported_at, ordinal)
    select '${CHECK_RUN}', job_id, '${CHECK_PART}', number, hash, 'missing', '${JOB_PARENTS.principal}', now(), 1
      from os.artifacts where job_id = '${JOB}' and number = 1;
  insert into os.delivery_reads (run_id, job_id, part_id, artifact, manifest_hash, ruling_at, reader_id, substantive, read_at, ordinal)
    select '${SCREEN_RUN}', job_id, '${CHECK_PART}', number, hash, (select number from os.rulings where id = '${RULING}'),
           '${JOB_PARENTS.principal}', true, now(), 2 from os.artifacts where job_id = '${JOB}' and number = 2;
  insert into os.screenings (id, subject, answer, job_id, part_id, run_id, artifact, manifest_hash, ruling_at, screened_by, screened_at)
    select '${DELIVERY}', 'delivery', 'passed', job_id, part_id, run_id, artifact, manifest_hash, ruling_at, reader_id, now()
      from os.delivery_reads where run_id = '${SCREEN_RUN}';
  insert into os.desk_reads (job_id, part_id, run_id, what, desk_at, entries, characters, budget, left_out, read_at, slice_key, event_at)
    select '${JOB}', '${APPROVAL_PART}', id, 'slice', 2, 2, 103, 20000, 0, now(), gen_random_uuid(), 0
      from os.runs where id in ('${VOID_RUN}', '${SAMPLE_RUN}');
  insert into os.action_requests (id, job_id, company_id, part_id, run_id, requested_by, requested_at, effect, rule_revision, class,
        handler, line, previous, slice_id, event_at, action_hash, purpose, client_id, deal_id, contact_id, party_id, authority_id,
        channel_id, use_id, artifact, screening_id, ruling_at, evidence_format, manifest_hash, endpoint_hash, destination_hash, evidence_hash)
    select case r.run_id when '${VOID_RUN}' then '${VOID}'::uuid else '${SENDING}'::uuid end,
           b.job_id, b.company_id, r.part_id, r.run_id, '${JOB_PARENTS.principal}', now(), 'delivery', 1, 'gated', 'test', b.job_id,
           case when r.run_id = '${SAMPLE_RUN}' then '${VOID}'::uuid end, r.id, r.event_at, repeat('a',64), 'sample', b.client_id,
           b.deal_id, b.contact_id, b.party_id, b.authority_id, b.channel_id, b.use_id, s.artifact, s.id, s.ruling_at, 1,
           s.manifest_hash, repeat('b',64), repeat('c',64), repeat('d',64)
      from os.job_births b join os.desk_reads r using(job_id) join os.screenings s using(job_id)
     where s.id = '${DELIVERY}' and r.run_id in ('${VOID_RUN}', '${SAMPLE_RUN}') order by r.run_id;
  insert into os.action_voids (request_id, reason, actor_id, voided_at)
    values ('${VOID}', 'authority', '${JOB_PARENTS.principal}', now());
  insert into os.releases (request_id, job_id, artifact, manifest_hash, action_hash, class, approved, decided_by, decided_at, event_id, entry, outbox_id)
    select id, job_id, artifact, manifest_hash, action_hash, class, true, '${CEO}', now(),
           (select event_id from os.alerts where id = '${ALERT}'), 1, id from os.action_requests where id = '${SENDING}';
  insert into os.outbox (request_id, action_hash, class, handler, release_id, approved, queued_at)
    select id, action_hash, class, handler, id, true, now() from os.action_requests where id = '${SENDING}';
  insert into os.delivery_receipts (request_id, receipt_id, job_id, part_id, artifact, manifest_hash, action_hash, class, sent_at)
    select id, gen_random_uuid(), job_id, part_id, artifact, manifest_hash, action_hash, class, now()
      from os.action_requests where id = '${SENDING}';
  insert into os.asks (id, kind, job_id, part_id, run_id, sending, about, asked_by, asked_at)
    values ('${CHOICE}', 'choice', '${JOB}', '${CHOICE_PART}', '${CHOICE_RUN}', null, 'Which one?', '${JOB_PARENTS.principal}', now()),
           ('${APPROVAL}', 'approval', '${JOB}', '${APPROVAL_PART}', '${APPROVAL_RUN}', '${SENDING}', 'Use this?', '${JOB_PARENTS.principal}', now());
  insert into os.ask_versions (ask_id, artifact, job_id, place)
    values ('${CHOICE}', 1, '${JOB}', 1), ('${CHOICE}', 2, '${JOB}', 2), ('${APPROVAL}', 2, '${JOB}', 1);
  insert into os.choices (ask_id, kind, picked, decided_by, decided_at)
    values ('${CHOICE}', 'choice', 2, '${CEO}', now());
  insert into os.approvals (ask_id, kind, job_id, artifact, company_id, client_id, deal_id, source_id, use_id, channel_id,
                            authority_id, contact_id, party_id, given_by, approved, source_key, digest, said_at, received_at, given_at)
    select '${APPROVAL}', 'approval', job_id, 2, company_id, client_id, deal_id, source_id, use_id, channel_id,
           authority_id, contact_id, party_id, giver_id, true, 'aud-approved', repeat('c', 64), now(), now(), now()
      from os.job_births where job_id = '${JOB}';

  insert into os.reply_holds (source_id, source_key, digest, received_at, job_id, client_id, deal_id, sending, ask_id)
    values ('${SOURCE}', 'change', repeat('d',64), now(), '${JOB}', '${JOB_PARENTS.client}', '${DEAL}', '${SENDING}', '${APPROVAL}');
  insert into os.reply_dispositions (source_id, source_key, kind, evidence, reader_id, decided_at)
    values ('${SOURCE}', 'change', 'correction', repeat('d',64), '${JOB_PARENTS.principal}', now());
  insert into os.job_corrections (id, job_id, part_id, ask_id, sending, artifact, deal_id, words, source_id, use_id, authority_id,
                                  source_key, digest, said_at, received_at)
    values ('${CORRECTION}', '${JOB}', '${APPROVAL_PART}', '${APPROVAL}', '${SENDING}', 2, '${DEAL}', 'Change title', '${SOURCE}', '${JOB_PARENTS.use}',
            '${JOB_PARENTS.authority}', 'change', repeat('d',64), now(), now());
  insert into os.correction_returns (correction_id, job_id, event_id)
    select '${CORRECTION}', '${JOB}', event_id from os.alerts where id = '${ALERT}';
  insert into os.correction_inputs (job_id, spec, correction_id) values ('${JOB}', 2, '${CORRECTION}');
  insert into os.completion_profiles (id, company_id, job_type_id, book_id, trial, required_rules, check_rules, choice, acceptance, final, settlement)
    values ('${PROFILE}', '${JOB_PARENTS.company}', '${JOB_PARENTS.jobType}', '${BOOK}', 'client_program', '{program.check}', '{program.check}', false, true, false, 'acceptance');
  insert into os.commission_terms (deal_id, profile_id, output, check_rules, corrections)
    values ('${DEAL}', '${PROFILE}', 'Reply', '{program.check}', true);
  insert into os.job_completion_terms (job_id, profile_id, company_id, job_type_id, book_id, client_id, deal_id)
    values ('${JOB}', '${PROFILE}', '${JOB_PARENTS.company}', '${JOB_PARENTS.jobType}', '${BOOK}', '${JOB_PARENTS.client}', '${DEAL}');
  insert into os.program_cases (id, profile_id, purpose, instructions, tool_id, fixture, expected)
    values ('${CASE}', '${PROFILE}', 'check', 'Compare output', '${JOB_PARENTS.tool}', 'input', 'output');
  insert into os.program_inputs (job_id, spec, purpose, case_id) values ('${JOB}', 2, 'check', '${CASE}');
  insert into os.program_executions (job_id, part_id, run_id, call_id, case_id, spec, purpose, tool_id, actor_id, artifact, manifest_hash,
                                     fixture, expected, actual, fixture_hash, expected_hash, actual_hash, matched, reported_at)
    select '${JOB}', '${FIRST}', '${RUN}', '${CALL}', c.id, 2, c.purpose, c.tool_id, '${JOB_PARENTS.principal}', 2, a.hash,
           c.fixture, c.expected, c.expected, c.fixture_hash, c.expected_hash, c.expected_hash, true, now()
      from os.program_cases c cross join os.artifacts a where c.id = '${CASE}' and a.job_id = '${JOB}' and a.number = 2;
  insert into os.job_completions (job_id, company_id, artifact, manifest_hash, kind, sending, ask_id, check_call, actor_id, completed_at)
    select job_id, '${JOB_PARENTS.company}', artifact, manifest_hash, 'acceptance', '${SENDING}', '${APPROVAL}', '${CALL}', '${ENGINE}', now()
      from os.delivery_receipts where request_id = '${SENDING}';
  set constraints all immediate;
  reset role;`,
  COUNTS,
  `set local session authorization ${AUDITOR}`,
  COUNTS,
  "rollback",
  COUNTS,
] as const;

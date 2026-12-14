// SPEC §7.4 item 6, a chain that grew — and §7.2 item 3, every row whatever a row policy says. No relation of the three
// schemas carries row security as the chain leaves them (measured 2026-12-07: relrowsecurity false on all thirteen
// then; piece 15's os.principals, the fourteenth, carries none either, nor do piece 17's twelve, piece 18's ten nor
// piece 19's three —
// before-the-call.ts holds the count at zero; the chain's three policies stand on the platform's realtime.messages,
// outside), so the row a policy hides is planted here, on a relation the chain "adds" after the call: a table of the
// owner's in os with row security enabled and forced and a policy that hides its one row from everyone the policy binds
// — seen hidden from a plain login that holds USAGE and SELECT, and seen by the superuser — beside a table of the
// installer's in os_chain and a sequence of the owner's in os_clock. Each object of the module's own, by its prefix;
// removed by the same hands.
import { asTheInstaller, asTheOwner } from "../../snapshot/fixtures/changes.ts";

export const GROWN_IN_OS = "os.aud_grown";
export const GROWN_IN_THE_LEDGERS = "os_chain.aud_grown";
export const GROWN_SEQUENCE = "os_clock.aud_grown_sequence";

/** The chain grown by the owner of os and by the installer: a row in each table, the one in os hidden by its policy. */
export async function growTheChain(): Promise<void> {
  await asTheOwner(
    `create table ${GROWN_IN_OS} (n integer)`,
    `insert into ${GROWN_IN_OS} values (1)`,
    `alter table ${GROWN_IN_OS} enable row level security`,
    `alter table ${GROWN_IN_OS} force row level security`,
    `create policy aud_hides on ${GROWN_IN_OS} using (false)`,
    `create sequence ${GROWN_SEQUENCE}`,
    `select pg_catalog.nextval('${GROWN_SEQUENCE}')`,
  );
  await asTheInstaller(`create table ${GROWN_IN_THE_LEDGERS} (n integer)`, `insert into ${GROWN_IN_THE_LEDGERS} values (1)`);
}

/** What the growth made, removed — its grants go with it. */
export async function takeTheGrowthBack(): Promise<void> {
  await asTheOwner(`drop table if exists ${GROWN_IN_OS}`, `drop sequence if exists ${GROWN_SEQUENCE}`);
  await asTheInstaller(`drop table if exists ${GROWN_IN_THE_LEDGERS}`);
}

/** What a plain login holds for the seen-first: USAGE on os and SELECT on the grown table, given by its owner — and taken back. */
export const givenThePlainLogin = (login: string): Promise<void> => asTheOwner(`grant usage on schema os to "${login}"`, `grant select on ${GROWN_IN_OS} to "${login}"`);
export const takenFromThePlainLogin = (login: string): Promise<void> => asTheOwner(`revoke select on ${GROWN_IN_OS} from "${login}"`, `revoke usage on schema os from "${login}"`);

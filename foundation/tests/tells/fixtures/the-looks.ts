// What a case of piece 19's T4 reads of a "look" (its SPEC §2 decisions 16 and 17): the rows of realtime.messages on
// the topics it names, read by the installer on the case's own session — so that its own transaction's rows are among
// them, which no other session sees. The owner holds INSERT on that table and nothing else: the session leaves the
// owner's role to read, and takes it again. A row is an act's when the session reads it on its topic after the act and
// did not before it; only the topics a case names are read. A reading holds the table's lightest lock until its
// transaction ends, and so does a send that was written: a case that has another session lock the table makes neither
// before that session is done.
import type { Client } from "pg";
import type { Message } from "../../broadcast/fixtures/the-door.ts";
import { valueOf } from "../../chain/fixtures/looking.ts";

export type { Message };

/** A company's topic, and the topic of an event that names no company — decision 17's two forms, spelled here by hand. */
export const theCompanysTopic = (company: string): string => `os:company:${company}`;
export const THE_SHARED_TOPIC = "os:shared";

const ON_THE_TOPICS = "select pg_catalog.to_jsonb(m) as row from realtime.messages m where m.topic = any($1::pg_catalog.text[]) order by m.inserted_at, m.id";

/** The rows on these topics, whole, as the installer reads them on the owner's session — which is the owner's again after. */
export async function rowsOn(session: Client, topics: readonly string[]): Promise<Message[]> {
  await session.query("reset role");
  try {
    return (await session.query<{ row: Message }>(ON_THE_TOPICS, [[...topics]])).rows.map(({ row }) => row);
  } finally {
    await session.query("set local role os_owner");
  }
}

/** What `act` wrote on these topics — the rows the session reads on them after it and did not before — beside what the act answered. */
export async function writtenOn<T>(session: Client, topics: readonly string[], act: () => Promise<T>): Promise<{ answered: T; written: Message[] }> {
  const before = await rowsOn(session, topics);
  const answered = await act();
  const after = await rowsOn(session, topics);
  return { answered, written: after.filter((row) => !before.some((stood) => stood.id === row.id)) };
}

/**
 * The day's partition of realtime.messages by its name with its schema — where a row the installer writes in UTC goes —
 * asked on the owner's session inside the transaction a case judges, so that the day is that transaction's own and no
 * midnight lies between the asking and the judging. The session leaves the owner's role and its own zone to write the
 * row, all in a savepoint that is rolled back: the row, its lock on the table, the role and the zone are as they were.
 */
export async function theDaysPartition(session: Client): Promise<string> {
  await session.query("savepoint the_day");
  try {
    await session.query("reset role");
    await session.query("set local timezone = 'UTC'");
    const into = "insert into realtime.messages (topic, extension, private, event, payload) values ('os:t4-the-day', 'broadcast', true, 'look', '{}')";
    return String(await valueOf(session, `${into} returning tableoid::pg_catalog.regclass::pg_catalog.text`));
  } finally {
    await session.query("rollback to savepoint the_day");
    await session.query("release savepoint the_day");
  }
}

// The instrument's new half seen to move: supabase_read_only_user's `select os.realtime_messages`, as the catalogue
// predicts it and as the server answers it — as it stands, with SELECT on realtime.messages granted to os_owner by the
// bench's superuser, and after that grant is revoked by the superuser; the table's ACL equal before and after.
import { onTheInstance } from "/home/dxb/DxB Global OS/foundation/tests/chain/fixtures/throwaway-database.ts";
import { valueOf } from "/home/dxb/DxB Global OS/foundation/tests/chain/fixtures/looking.ts";
import { predictedFor } from "/home/dxb/DxB Global OS/foundation/tests/separation/fixtures/attempts-catalogue.ts";
import { SCHEMAS } from "/home/dxb/DxB Global OS/foundation/tests/separation/fixtures/attempts-classes.ts";
import { answerOnItsOwn } from "/home/dxb/DxB Global OS/foundation/tests/separation/fixtures/attempts-forms.ts";
import { asTheSuperuser } from "/home/dxb/DxB Global OS/foundation/tests/snapshot/fixtures/superuser.ts";
import { assertFoundationTarget, connectionString } from "/home/dxb/DxB Global OS/foundation/tests/node_modules/@dxb-foundation/bench/src/index.ts";
import pg from "/home/dxb/DxB Global OS/foundation/tests/node_modules/pg/lib/index.js";

// fixtures/attempts-outside.ts's way in, without vitest: the bench's address with the reader's name, the guard first.
async function asTheReader<T>(work: (client: pg.Client) => Promise<T>): Promise<T> {
  const address = new URL(connectionString());
  const client = new pg.Client({ host: address.hostname, port: Number(address.port), database: address.pathname.slice(1), user: READER, password: decodeURIComponent(address.password) });
  await client.connect();
  try {
    await assertFoundationTarget(client);
    if ((await valueOf(client, "select current_user::text")) !== READER) throw new Error("not the reader");
    return await work(client);
  } finally {
    await client.end();
  }
}

const READER = "supabase_read_only_user";
const THE_ATTEMPT = "select os.realtime_messages";
const aclOfTheTable = (): Promise<unknown> => onTheInstance((installer) => valueOf(installer, "select relacl::text from pg_catalog.pg_class where oid = 'realtime.messages'::regclass"));

async function seen(label: string): Promise<void> {
  const predicted = (await predictedFor(READER, SCHEMAS.new)).find((one) => `${one.operation} ${one.object}` === THE_ATTEMPT);
  if (predicted === undefined) throw new Error(`${THE_ATTEMPT} is not predicted`);
  const answered = await asTheReader((reader) => answerOnItsOwn(reader, predicted.statement));
  console.log(`${label}: predicted=${predicted.says} | answered=${answered} | ${predicted.says === answered ? "agree" : "MISMATCH"}`);
}

const aclBefore = await aclOfTheTable();
await seen("as it stands");
await asTheSuperuser("grant select on table realtime.messages to os_owner");
try {
  await seen("SELECT granted to os_owner by the superuser");
} finally {
  await asTheSuperuser("revoke select on table realtime.messages from os_owner");
}
await seen("revoked by the superuser");
const aclAfter = await aclOfTheTable();
console.log(`the table's ACL as it was: ${aclAfter === aclBefore}`);

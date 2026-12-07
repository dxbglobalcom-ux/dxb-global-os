// usage: node a-session-nobody-guards.ts
//
// One session on the bench's own address, opened the way a caller who takes no care opens one: the driver is handed
// the address and a bound, and left to read the rest from this process's environment. It asks the server what kind of
// backend serves it and under which name, then asks one question with a parameter, and prints
// `CAME_IN as <backend type> named "<application name>"; a query with parameters <answered | refused SQLSTATE>` — or,
// when the session does not open, `ENDED <why>`: `server <SQLSTATE>` for the server's refusal, `driver <code or
// message>` otherwise. A test starts it with the variables it plants (fixtures/the-callers-shell.ts) to see what they
// do to such a session. The address is the bench's fixed local one, which is no secret, and it is never printed.
import { Client, DatabaseError } from "pg";
import { connectionString } from "@dxb-foundation/bench";

function why(failure: unknown): string {
  if (failure instanceof DatabaseError) return `server ${failure.code ?? "no SQLSTATE"}`;
  const code = (failure as { code?: unknown }).code;
  if (typeof code === "string") return `driver ${code}`;
  return `driver ${failure instanceof Error ? failure.message : String(failure)}`;
}

const WHO = "select backend_type, application_name from pg_catalog.pg_stat_activity where pid = pg_catalog.pg_backend_pid()";

let client: Client | undefined;
try {
  client = new Client({ connectionString: connectionString(), connectionTimeoutMillis: 10_000 });
  client.on("error", () => undefined);
  await client.connect();
  const { rows } = await client.query<{ backend_type: string; application_name: string }>(WHO);
  const withParameters = await client.query("select $1::pg_catalog.text as asked", ["asked"]).then(
    () => "answered",
    (refusal: unknown) => `refused ${why(refusal).replace(/^server /, "")}`,
  );
  console.log(`CAME_IN as ${rows[0]?.backend_type} named "${rows[0]?.application_name}"; a query with parameters ${withParameters}`);
} catch (failure) {
  console.log(`ENDED ${why(failure)}`);
} finally {
  await client?.end().catch(() => undefined);
}

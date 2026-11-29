// node as.mjs <login> <file>: runs each statement of <file> (separated by a line ";;") on ONE session of the login,
// over TCP with the bench's password file. Prints each statement and OK <rows> or ERROR <sqlstate> <message>.
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
const R = "/home/dxb/DxB Global OS/foundation/bench";
const { Client, DatabaseError } = createRequire(`${R}/package.json`)("pg");
const { loginConnectionString } = await import(`${R}/src/index.ts`);
const [role, file] = process.argv.slice(2);
const statements = readFileSync(file, "utf8").split(/\n;;\n/).map((s) => s.trim()).filter(Boolean);
const client = new Client({ connectionString: loginConnectionString(role), connectionTimeoutMillis: 10000 });
client.on("error", () => undefined);
client.on("notice", (n) => console.log(`    NOTICE ${n.severity} ${n.message}`));
try { await client.connect(); } catch (f) { console.log(`CONNECT FAILED ${f?.code ?? f?.constructor?.name}`); process.exit(1); }
for (const sql of statements) {
  try {
    const res = await client.query(sql);
    const results = Array.isArray(res) ? res : [res];
    const last = results[results.length - 1];
    const rows = last.rows?.length ? JSON.stringify(last.rows) : `(${last.command} ${last.rowCount ?? ""})`;
    console.log(`[${role}] ${sql.replace(/\s+/g, " ")}\n    OK ${rows}`);
  } catch (f) {
    const said = f instanceof DatabaseError ? `${f.code} ${f.message}` : `client-side ${f?.constructor?.name}`;
    console.log(`[${role}] ${sql.replace(/\s+/g, " ")}\n    ERROR ${said}`);
  }
}
await client.end();

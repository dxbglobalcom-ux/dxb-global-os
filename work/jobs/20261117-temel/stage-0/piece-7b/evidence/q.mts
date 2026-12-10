// piece 7 measuring helper. node --experimental-strip-types q.mts <who> <file.sql>
// who: installer | login:<os login> | pw:<role> (bench's local password) | url-less
// Blocks begin with `-- @ label`; label starting with ! prints only errors. Errors print SQLSTATE and message.
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
const req = createRequire("/home/dxb/DxB Global OS/foundation/bench/");
const { Client } = req("pg");
const bench = await import("/home/dxb/DxB Global OS/foundation/bench/src/index.ts");
export function urlFor(who: string): string {
  if (who === "installer") return "postgresql://postgres:<the bench's local password>@127.0.0.1:54522/postgres";
  if (who.startsWith("login:")) return bench.loginConnectionString(who.slice(6));
  if (who.startsWith("pw:")) return `postgresql://${who.slice(3)}:postgres@127.0.0.1:54522/postgres`;
  throw new Error("who?");
}
const red = (s: unknown) => String(s).replace(/SCRAM-SHA-256\$[^\s'"|]*/g, "SCRAM-SHA-256$<…>").replace(/(postgresql:\/\/[^:]+:)[^@]+@/g, "$1<…>@");
function blocks(text: string) {
  const out: { label: string; sql: string }[] = []; let cur: any = null;
  for (const line of text.split("\n")) { const m = /^-- @ (.*)$/.exec(line); if (m) { cur = { label: m[1], sql: "" }; out.push(cur); continue; } if (cur) cur.sql += line + "\n"; }
  return out.filter((b) => b.sql.trim() !== "");
}
if (process.argv[1].endsWith("q.mts")) {
  const [who, file] = process.argv.slice(2);
  const c = new Client({ connectionString: urlFor(who), types: { getTypeParser: () => (v: any) => v } });
  c.on("error", () => undefined);
  await c.connect();
  for (const b of blocks(readFileSync(file, "utf8"))) {
    const quiet = b.label.startsWith("!");
    try {
      const r = await c.query({ text: b.sql, rowMode: "array" });
      if (quiet) continue;
      console.log(`== ${b.label}`);
      for (const res of Array.isArray(r) ? r : [r]) {
        if (!res.rows || res.fields.length === 0) { console.log(`  (${res.command} ${res.rowCount ?? ""})`); continue; }
        for (const row of res.rows) console.log("  " + red(row.map((v: any) => (v === null ? "∅" : v)).join(" | ")));
      }
    } catch (e: any) { console.log(`== ${b.label}\n  ERROR ${e.code ?? ""} ${red(e.message)}`); await c.query("rollback").catch(() => undefined); }
  }
  await c.end();
}

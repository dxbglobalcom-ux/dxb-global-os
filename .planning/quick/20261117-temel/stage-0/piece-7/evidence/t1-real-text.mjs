// B85 stage 0 piece 7, hand T1 — the real separation text, written from the raw evidence and from nothing else.
// node t1-real-text.mjs   — reads only files; connects nowhere; imports nothing of foundation/.
//
// Writes beside itself:
//   t1-real-text.out     the text (SPEC §4): `separation-format 1`, then every line sorted by its UTF-8 bytes
//   t1-sources.tsv       each line with the evidence its fields were taken from
//   t1-crosscheck.out    what was compared between two sources, and how it came out
//
// Where each line group comes from:
//   role, member          m1.out
//   grant … to PUBLIC     m3-true.tsv — the rows of ONE login, kind `type` dropped: which items exist (285);
//                         their grantor and stored|default: m7f.out (databases), lead-u1.out (schema net), and for
//                         every other object the SECOND source below, since piece 7's evidence holds no ACL of it
//   grant, owner (new)    foundation/tests/snapshot/expected/real.snapshot.txt
//   default-acl           m4.out, `pg_default_acl whole`
//   power                 m1.out (attributes; who holds a predefined role with its privileges)
//   becomes               m5cat.out
//
// THE SECOND SOURCE is piece 6's catalogue inventory of this bench's recipe, taken 2026-11-23 on another instance
// (piece-6/evidence/inv-r1-1-real-chain.txt.gz: identity | owner | stored ACL, `∅` for NULL). It is not a
// measurement of 2026-11-28's instance. Every line that leans on it is marked `piece-6 inventory` in t1-sources.tsv,
// and the cross-check says whether its PUBLIC items are the same 285 that piece 7 measured.
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { gunzipSync } from "node:zlib";

const beside = (name) => fileURLToPath(new URL(name, import.meta.url));
const read = (name) => readFileSync(beside(name), "utf8");
const SNAPSHOT = "../../../../../../foundation/tests/snapshot/expected/real.snapshot.txt";
const INVENTORY = "../../piece-6/evidence/inv-r1-1-real-chain.txt.gz";

const byBytes = (one, other) => Buffer.compare(Buffer.from(one, "utf8"), Buffer.from(other, "utf8"));
const fail = (why) => {
  throw new Error(`t1-real-text: ${why}`);
};

/** A name the server's quote_ident leaves as it is; anything else is not spelled here by guess. */
const ident = (name) => (/^[a-z_][a-z0-9_]*$/.test(name) ? name : fail(`"${name}" may need quoting: spell it by hand`));
const isAChainRole = (role) => role.startsWith("os_");
const NEW_SCHEMAS = ["os", "os_chain"];
const LEFT_OUT_SCHEMAS = ["pg_catalog", "information_schema", "pg_toast"];

/** The rows under `== <title…` of a q.mts output, each split at ` | `. */
function section(text, title) {
  const all = text.split("\n");
  const from = all.findIndex((line) => line.startsWith(`== ${title}`));
  if (from < 0) fail(`no section "${title}"`);
  const until = all.findIndex((line, at) => at > from && !line.startsWith("  "));
  return all.slice(from + 1, until < 0 ? undefined : until).map((line) => line.slice(2).split(" | "));
}

const PRIVILEGE = { r: "SELECT", a: "INSERT", w: "UPDATE", d: "DELETE", D: "TRUNCATE", x: "REFERENCES", t: "TRIGGER", m: "MAINTAIN", X: "EXECUTE", U: "USAGE", C: "CREATE", c: "CONNECT", T: "TEMPORARY" };

/** The items of an ACL as the server prints it — `{a=rw/b,=U/b}` or the same without braces; `∅` and `{}` hold none. */
function itemsOf(acl) {
  const inner = acl.replace(/^\{|\}$/g, "");
  if (inner === "" || inner === "∅") return [];
  return inner.split(",").flatMap((item) => {
    const [, grantee, letters, grantor] = /^([a-z_0-9]*)=([A-Za-z*]+)\/([a-z_0-9]+)$/.exec(item) ?? fail(`an ACL item not read: ${item}`);
    return [...letters.matchAll(/([A-Za-z])(\*?)/g)].map(([, letter, star]) => ({
      grantee: grantee === "" ? "PUBLIC" : grantee,
      privilege: PRIVILEGE[letter] ?? fail(`a privilege letter not known: ${letter}`),
      option: star === "*" ? "t" : "f",
      grantor,
    }));
  });
}

/** What PUBLIC holds on an object whose ACL is NULL (the server's acldefault), by the grant line's kind. */
const PUBLIC_BY_DEFAULT = { function: ["EXECUTE"], language: ["USAGE"], database: ["TEMPORARY", "CONNECT"], schema: [], relation: [] };

/** PUBLIC's items of an ACL as text and its owner: `{ privilege, grantor, how }`, how `stored` or the owner's `default`. */
function publicItemsOf(kind, { owner, acl }) {
  if (acl === "∅") return PUBLIC_BY_DEFAULT[kind].map((privilege) => ({ privilege, grantor: owner, how: "default" }));
  return itemsOf(acl).filter((item) => item.grantee === "PUBLIC").map(({ privilege, grantor }) => ({ privilege, grantor, how: "stored" }));
}

const lines = [];
const sources = [];
const say = (line, source) => {
  lines.push(line);
  sources.push(`${line}\t${source}`);
};
const checks = [];

// ---------- roles
const m1 = read("m1.out");
const roles = section(m1, "roles:").map(([name, login, superuser, createrole, createdb, bypassrls, replication, inherit, connlimit, validuntil]) => {
  if (validuntil !== "f") fail(`role ${name} is valid until a time m1.out does not hold`);
  return { name, login, superuser, createrole, createdb, bypassrls, replication, inherit, connlimit };
});
for (const r of roles) {
  const flags = `super ${r.superuser} inherit ${r.inherit} createrole ${r.createrole} createdb ${r.createdb} login ${r.login} replication ${r.replication} bypassrls ${r.bypassrls}`;
  say(`role ${ident(r.name)} ${flags} connlimit ${r.connlimit} validuntil -`, "m1.out roles");
}
for (const [member, role, admin, inherit, set, grantor] of section(m1, "auth_members:")) {
  say(`member ${ident(role)} has ${ident(member)} admin ${admin} inherit ${inherit} set ${set} by ${ident(grantor)}`, "m1.out auth_members");
}

// ---------- the second source
/** The schema an object of a grant line stands in; none for a database or a language. */
function schemaOf(kind, object) {
  if (kind === "schema") return object;
  return kind === "relation" || kind === "function" ? object.slice(0, object.indexOf(".")) : undefined;
}
function isOutside(kind, object) {
  const schema = schemaOf(kind, object);
  return schema === undefined || !(NEW_SCHEMAS.includes(schema) || LEFT_OUT_SCHEMAS.includes(schema) || /^pg_(toast_)?temp_/.test(schema));
}
// An inventory identity's type word, and the kind a grant line gives it. An index, a composite type, a toast table: none.
const KIND_OF_TYPE_WORD = { database: "database", language: "language", schema: "schema", table: "relation", view: "relation", sequence: "relation", "materialized view": "relation", "foreign table": "relation", function: "function", aggregate: "function", procedure: "function" };
const ELSEWHERE = ["pg_attribute", "pg_tablespace", "pg_foreign_data_wrapper", "pg_foreign_server", "pg_parameter_acl"];
/** Every object outside, as a grant line spells it (`pg_catalog.` dropped from a routine's argument types) → its owner and ACL. */
const second = new Map();
/** What piece 7's cells could not have shown: PUBLIC or a chain role on a column, a tablespace, an fdw, a server, a parameter. */
const unmeasured = [];
for (const line of gunzipSync(readFileSync(beside(INVENTORY))).toString("utf8").split("\n")) {
  const fields = line.split("|");
  const [catalogue] = fields;
  const [owner, acl] = fields.slice(-3);
  const identity = fields.slice(1, -3).join("|");
  if (ELSEWHERE.includes(catalogue)) {
    const crosses = itemsOf(acl).some((item) => item.grantee === "PUBLIC" || isAChainRole(item.grantee));
    if (crosses && !LEFT_OUT_SCHEMAS.some((schema) => identity.includes(` ${schema}.`))) unmeasured.push(`${catalogue} ${identity} ${acl}`);
    continue;
  }
  const word = Object.keys(KIND_OF_TYPE_WORD).find((type) => identity.startsWith(`${type} `));
  if (!["pg_database", "pg_language", "pg_namespace", "pg_class", "pg_proc"].includes(catalogue) || word === undefined) continue;
  const kind = KIND_OF_TYPE_WORD[word];
  const object = identity.slice(word.length + 1);
  // Asked while the identity still carries its own schema — a routine of pg_catalog too.
  if (!isOutside(kind, object)) continue;
  const open = object.indexOf("(");
  second.set(`${kind} ${kind === "function" ? object.slice(0, open) + object.slice(open).replaceAll("pg_catalog.", "") : object}`, { owner, acl });
}
/** Whether a second-source item agrees with the end of a line, `<grantor> <stored|default>`; it names no owner of a database, and there only `how` is compared. */
const saysTheSame = ({ grantor, how }, tail) => (grantor === "" ? tail.endsWith(` ${how}`) : tail === `${grantor} ${how}`);

// ---------- PUBLIC's items outside
const cells = read("m3-true.tsv").split("\n").filter((row) => row !== "").map((row) => row.split("\t"));
const cellsOf = (login) => cells.filter(([role, , kind]) => role === login && kind !== "type").map(([, schema, kind, object, privilege, cause]) => ({ schema, kind, object, privilege, cause }));
const measured = cellsOf("os_engine");
if (measured.length !== 285) fail(`one login's cells without types are ${measured.length}, not 285`);
const flat = (list) => list.map((cell) => Object.values(cell).join("\t")).sort().join("\n");
for (const login of ["os_owner", "os_executor", "os_intake", "os_reader"]) {
  if (flat(cellsOf(login)) !== flat(measured)) fail(`${login}'s cells are not os_engine's`);
}
if (measured.some((cell) => cell.cause !== "PUBLIC")) fail("a cell not caused by PUBLIC");
checks.push("m3-true.tsv: 285 cells without types for os_engine, each caused by PUBLIC; the other four logins hold the same 285 — OK");

// The types of a schema the measuring session saw without its name (its search_path held public and extensions): a
// routine's argument of such a type is printed bare by m3, and with its schema under an empty search_path.
const bareTypes = new Map();
for (const [role, schema, kind, object] of cells) {
  if (role === "os_engine" && kind === "type" && !object.includes(".")) bareTypes.set(object.replace(/\[\]$/, ""), schema);
}
function qualifiedArgument(argument) {
  const base = argument.replace(/\[\]$/, "");
  const schema = base.includes(".") ? undefined : bareTypes.get(base);
  return schema === undefined ? argument : `${ident(schema)}.${argument}`;
}
/** A routine as `regprocedure` prints it under an empty search_path, from m3's print of it and its schema. */
function routineUnderAnEmptyPath(schema, printed) {
  const open = printed.indexOf("(");
  const name = printed.slice(0, open);
  const args = printed.slice(open + 1, -1);
  return `${name.startsWith(`${schema}.`) ? name : `${schema}.${name}`}(${args === "" ? "" : args.split(",").map(qualifiedArgument).join(",")})`;
}
const KIND_OF_CELL = { database: "database", language: "language", schema: "schema", table: "relation", view: "relation", sequence: "relation", function: "function", "function-definer": "function" };

// Piece 7's own ACLs: the four databases (m7f.out, the first login's block: name | allowconn | CONNECT | TEMP | CREATE |
// datacl — no owner) and everything of schema net (lead-u1.out: kind | name | owner | acl).
const own = new Map();
const m7f = read("m7f.out").split("\n");
if (m7f[0] !== "#### os_engine") fail("m7f.out does not begin with os_engine's block");
for (const row of m7f.slice(1, m7f.findIndex((line) => line.startsWith("== ")))) {
  const [name, , , , , acl] = row.slice(2).split(" | ");
  own.set(`database ${name}`, { owner: "", acl, source: "m7f.out datacl" });
}
for (const [type, name, owner, acl] of section(read("lead-u1.out"), "acl net schema")) {
  own.set(`${type === "schema" ? "schema" : type === "fn" ? "function" : "relation"} ${name}`, { owner, acl, source: "lead-u1.out acl" });
}
// The one thing no evidence of this bench holds: who owns a database whose ACL is NULL, and so grants its default items.
const OWNER_NOT_MEASURED = "postgres";
const NOT_MEASURED = "m7f.out (NULL ACL: default) · grantor = the database's owner, NOT in this bench's evidence — BENCH-FACTS.md §2 says `_supabase (owner postgres)` of the old bench, 2026-11-22";

const publicLines = [];
for (const cell of measured) {
  const kind = KIND_OF_CELL[cell.kind] ?? fail(`a cell of a kind not known: ${cell.kind}`);
  const object = kind === "function" ? routineUnderAnEmptyPath(cell.schema, cell.object) : kind === "database" || kind === "language" ? ident(cell.object) : cell.object;
  const head = `grant ${kind} ${object} to PUBLIC ${cell.privilege} option f by `;
  const itemBy = (held) => (held === undefined ? undefined : publicItemsOf(kind, held).find((item) => item.privilege === cell.privilege));
  const [byOwn, bySecond] = [itemBy(own.get(`${kind} ${object}`)), itemBy(second.get(`${kind} ${object}`))];
  const item = byOwn ?? bySecond ?? fail(`no source says grantor and stored|default of ${head}`);
  const tail = `${item.grantor === "" ? OWNER_NOT_MEASURED : item.grantor} ${item.how}`;
  // Where both sources speak, they must say the same.
  if (bySecond !== undefined && !saysTheSame(bySecond, tail)) fail(`two sources differ on ${head}: "${tail}" and "${bySecond.grantor} ${bySecond.how}"`);
  publicLines.push(head + tail);
  const source = byOwn === undefined ? "piece-6 inventory (grantor, stored|default) · m3-true.tsv (the item exists)" : item.grantor === "" ? NOT_MEASURED : `${own.get(`${kind} ${object}`).source}${item.how === "default" ? " (NULL ACL, its owner)" : ""}`;
  say(head + tail, source);
}
checks.push(`PUBLIC's items outside: ${publicLines.length} lines written; where piece 7's own ACL and the piece-6 inventory both hold the object they agree — OK`);

// The second source, asked the other way round: every PUBLIC item it holds outside, of the kinds piece 7 measured.
const secondPublic = [...second].flatMap(([key, held]) => {
  const kind = key.slice(0, key.indexOf(" "));
  return publicItemsOf(kind, held).map((item) => ({ head: `grant ${key} to PUBLIC ${item.privilege} option f by `, item }));
});
const writtenAs = (head) => publicLines.find((line) => line.startsWith(head));
const onlySecond = secondPublic.filter(({ head, item }) => writtenAs(head) === undefined || !saysTheSame(item, writtenAs(head).slice(head.length))).map(({ head, item }) => `${head}${item.grantor} ${item.how}`);
const onlyMeasured = publicLines.filter((line) => !secondPublic.some(({ head, item }) => line.startsWith(head) && saysTheSame(item, line.slice(head.length))));
const listed = (list) => `${list.length}${[...list].sort(byBytes).map((line) => `\n    ${line}`).join("")}`;
checks.push(`piece-6 inventory, read whole: ${secondPublic.length} PUBLIC items outside (database, language, schema, relation, function)`);
checks.push(`  only in the inventory: ${listed(onlySecond)}`, `  only in piece 7's measurement: ${listed(onlyMeasured)}`);
checks.push(`piece-6 inventory: PUBLIC or chain-role items on a column outside the catalogue's schemas, a tablespace, an fdw, a server, a parameter: ${listed(unmeasured)}`);
const snapshot = read(SNAPSHOT).split("\n").slice(1, -1);
const databaseInSnapshot = snapshot.filter((line) => /^grant database \S+ to PUBLIC /.test(line));
checks.push(`committed snapshot: its ${databaseInSnapshot.length} PUBLIC lines of the database are among the lines written — ${databaseInSnapshot.every((line) => publicLines.includes(line)) ? "OK" : "DIFFER"}`);

// ---------- the new side, from the snapshot
const GRANT = /^grant (schema|relation|column|function) (.+) to (\S+) [A-Z]+(?: [A-Z]+)? option [tf] by \S+ (?:stored|default)$/;
const OWNED = /^(?:(schema) (\S+)|(relation) (\S+) kind [rpvmSf]|(function) (\S.*\)) kind [fpaw]) owner (\S+)/;
for (const line of snapshot) {
  const [, grantKind, grantObject, grantee] = GRANT.exec(line) ?? [];
  if (grantKind !== undefined) {
    const onTheNewSide = grantKind === "schema" ? NEW_SCHEMAS.includes(grantObject) : NEW_SCHEMAS.some((schema) => grantObject.startsWith(`${schema}.`));
    if (onTheNewSide && !isAChainRole(grantee)) say(line, "real.snapshot.txt (a new-side object, a grantee that is not the chain's)");
    if (!onTheNewSide && (grantee === "PUBLIC" || isAChainRole(grantee))) fail(`the snapshot holds an outside item this script did not expect: ${line}`);
  }
  const owned = OWNED.exec(line);
  if (owned !== null && !isAChainRole(owned[7])) {
    const [kind, object] = owned.slice(1, 7).filter((part) => part !== undefined);
    say(`owner ${kind} ${object} ${owned[7]}`, `real.snapshot.txt ${kind} line`);
  }
  if (/^outside owns /.test(line)) fail(`a chain role owns something outside: ${line}`);
}

// ---------- default-acl
for (const [role, schema, objtype, acl] of section(read("m4.out"), "pg_default_acl whole")) {
  if (schema !== "(global)" && !NEW_SCHEMAS.includes(schema)) continue;
  const head = `for ${ident(role)} in ${schema === "(global)" ? "*" : ident(schema)} on ${objtype}`;
  const items = itemsOf(acl);
  if (items.length === 0) say(`default-acl-none ${head}`, "m4.out pg_default_acl");
  for (const item of items) say(`default-acl ${head} to ${item.grantee} ${item.privilege} option ${item.option}`, "m4.out pg_default_acl");
}

// ---------- power
const holders = new Map(section(m1, "predefined: role | members with privileges").map(([role, members]) => [role, members.split(",")]));
const superusers = roles.filter((r) => r.superuser === "t").map((r) => r.name);
const POWER_OF = { pg_read_all_data: "reads-all", pg_write_all_data: "writes-all", pg_signal_backend: "signals" };
for (const name of superusers) {
  for (const power of ["reads-all", "writes-all", "signals", "passes-row-security"]) say(`power ${ident(name)} ${power} by superuser`, "m1.out roles (super)");
}
for (const [predefined, power] of Object.entries(POWER_OF)) {
  for (const holder of holders.get(predefined) ?? fail(`m1.out names no holder list of ${predefined}`)) {
    if (!superusers.includes(holder)) say(`power ${ident(holder)} ${power} by ${predefined}`, "m1.out predefined (USAGE = the inherit chain)");
  }
}
for (const r of roles) {
  if (r.bypassrls === "t" && r.superuser !== "t") say(`power ${ident(r.name)} passes-row-security by attribute`, "m1.out roles (bypassrls)");
}

// ---------- becomes
for (const [from, to, , , set] of section(read("m5cat.out"), "pg_has_role TRUE")) {
  if (set === "t" && (isAChainRole(from) || isAChainRole(to))) say(`becomes ${ident(from)} ${ident(to)}`, "m5cat.out (SET)");
}

// ---------- write
for (const line of lines) if (/[\\\r\n]/.test(line)) fail(`a line that would need an escape: ${line}`);
const sorted = [...lines].sort(byBytes);
writeFileSync(beside("t1-real-text.out"), ["separation-format 1", ...sorted].map((line) => `${line}\n`).join(""));
writeFileSync(beside("t1-sources.tsv"), `${[...sources].sort(byBytes).join("\n")}\n`);
const count = (kind) => sorted.filter((line) => line.startsWith(`${kind} `)).length;
const KINDS = ["role", "member", "grant", "owner", "default-acl", "default-acl-none", "power", "becomes"];
checks.push(`lines written: ${sorted.length + 1} with the first — ${KINDS.map((kind) => `${kind} ${count(kind)}`).join(", ")}; of the grants ${publicLines.length} to PUBLIC`);
const bySource = new Map();
for (const row of sources) bySource.set(row.split("\t")[1], (bySource.get(row.split("\t")[1]) ?? 0) + 1);
checks.push("lines by source:", ...[...bySource].map(([source, n]) => `  ${n}\t${source}`));
writeFileSync(beside("t1-crosscheck.out"), `${checks.join("\n")}\n`);
process.stdout.write(`${checks.join("\n")}\n`);

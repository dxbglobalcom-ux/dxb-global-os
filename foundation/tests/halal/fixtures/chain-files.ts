import { review as birth, open } from "../../birth/fixtures/files.ts";
import { body, creations, firstForms, relation, separate } from "../../birth/fixtures/files-sql.ts";
import { close } from "../../memory/fixtures/comparisons.ts";

const pathOf = (door: string) => "functions/" + door + ".sql";
export const migration = "schema/0021-the-halal-screen.sql";
export const guard = pathOf("fn_ruling_signed");
export const write = pathOf("ruling_write"), decide = pathOf("screen_decide");
export const read = pathOf("rulings_read"), report = pathOf("screen_report"), screen = pathOf("fn_screen");
export const order = pathOf("order_read");
export const required = [migration, guard, write, decide, read, report, screen, order, pathOf("fn_order_texts"),
  ...["fn_screen_form", "fn_answers", "fn_rulings_in_force", "fn_first_parts", "part_transition"].map(pathOf)];
export const writers = new Map([
  ["rulings", [write]], ["ruling_terms", [write]], ["screenings", [report]],
  ["screening_rulings", [report]], ["screening_answers", [decide]],
]);

// Use the birth lexer's name, comment, escape and quote rules. Pass the
// *whole* stream through it, not just the first routine in a schema file.
function tokens(text: string) {
  let tag = "$q$";
  while (text.includes(tag)) tag = "$q" + tag.slice(1);
  return body("as " + tag + text + tag);
}

function scan(file: string, text: string, issues: Set<string>) {
  // Only ignore complete metadata statements. A quoted routine or DO
  // block is still scanned recursively, including SQL after a comment.
  const sql = separate(tokens(text), ";").flatMap(stmt => {
    const metadata = (stmt[0] === "comment" && stmt[1] === "on") ||
      (["grant", "revoke"].includes(stmt[0]) && stmt.includes("on"));
    return metadata ? [] : [...stmt, ";"];
  });
  const target = (table: string) => {
    if (writers.has(table) && !writers.get(table)!.includes(file)) issues.add("writer " + table);
  };
  for (const { table } of creations(sql)) target(table);
  for (const [i, word] of sql.entries()) {
    if (word.startsWith("'")) {
      if (/ruling|screen|\b(?:effects?|execute)\b/i.test(word)) {
        const definition = sql.slice(sql.lastIndexOf(";", i) + 1, i).join(" ");
        const firstGuard = file === migration && /^create (?:or replace )?function os \. fn_ruling_signed \( \).* as$/.test(definition);
        scan(firstGuard ? guard : file, word.slice(1), issues);
      }
      continue;
    }
    if (word === 'U&"') issues.add("unresolved");
    if (word === "execute" && !["on", "function", "procedure"].includes(sql[i + 1])
      && (file.startsWith("functions/") || file >= migration)) issues.add("unresolved");
    if (word === "ruling_write" && sql[i + 1] === "(" && file !== write &&
        (sql[i - 1] !== "." || sql[i - 2] === "os")) issues.add("ruling call");
    if (["effect", "effects"].includes(word) && (file === write || sql.includes("ruling_terms"))) issues.add("removed");
    if (word === "ruling_terms" && ![write, screen, guard].includes(file) &&
        (sql[i - 1] !== "." || sql[i - 2] === "os")) {
      // The schema declares the table, its keys, triggers and comments.
      // In function files even a row declaration is a reader.
      const prefix = sql.slice(sql.lastIndexOf(";", i) + 1, i);
      if (file.startsWith("functions/") || prefix.some(t =>
        ["select", "perform", "join", "from", "copy", "return", "declare"].includes(t)) ||
        (prefix.includes("table") && !["create", "alter", "comment", "lock"].includes(prefix[0]))) {
        issues.add("term reader");
      }
    }
    let at = i + 1;
    if (word === "merge") {
      if (sql[at++] !== "into") continue;
    } else if (word === "delete") {
      if (sql[at++] !== "from") continue;
    } else if (word === "truncate") {
      if (sql[at] === "table") at++;
    } else if (word !== "update") continue;
    while (at < sql.length) {
      const row = relation(sql, at);
      target(row.table);
      if (word !== "truncate" || sql[row.at] !== ",") break;
      at = row.at + 1;
    }
  }
}

function call(sql: string[], i: number, name: string) {
  return sql[i] === name && sql[i + 1] === "(" && (sql[i - 1] !== "." || sql[i - 2] === "os");
}

// Accept direct, positional, qualified, subscripted and loop-bound inputs.
// Runtime probes with one marked phrase at a time test the actual values.
function checked(sql: string[], door: string, arg: string, position: number) {
  const names = new Set([arg, "$" + position]);
  const carries = (expr: string[]) => expr.some((t, i) => names.has(t) &&
    (expr[i - 1] !== "." || expr[i - 2] === door || names.has(expr[i - 2])));
  for (const stmt of separate(sql, ";")) {
    for (const [i, t] of stmt.entries()) {
      if ((t === ":=" || (t === "=" && i === 1)) && carries(stmt.slice(i + 1))) names.add(stmt[i - 1]);
      if (t === "into" && stmt.includes("select") && carries(stmt.slice(0, i))) {
        names.add(stmt[i + (stmt[i + 1] === "strict" ? 2 : 1)]);
      }
      if (t === "foreach" && carries(stmt.slice(i + 2, stmt.indexOf("loop", i)))) names.add(stmt[i + 1]);
      if (t === "unnest" && stmt[i + 1] === "(") {
        const end = close(stmt, i + 1);
        if (!carries(stmt.slice(i + 2, end))) continue;
        const alias = end + (stmt[end + 1] === "as" ? 2 : 1);
        names.add(stmt[alias]);
        if (stmt[alias + 1] === "(") names.add(stmt[alias + 2]);
      }
    }
    if (stmt.some((_, i) => call(stmt, i, "fn_looks_secret") &&
        carries(stmt.slice(i + 2, close(stmt, i + 1))))) return true;
  }
  return false;
}

function locks(sql: string[], table: string, strength = "for no key update") {
  const size = strength.split(" ").length;
  for (const [i, t] of sql.entries()) {
    if (!["from", "join", ","].includes(t)) continue;
    const { table: name, at } = relation(sql, i + 1);
    if (table !== name) continue;
    const alias = sql[at + Number(sql[at] === "as")];
    let depth = 0;
    for (let j = at; j < sql.length && sql[j] !== ";"; j++) {
      if (sql[j] === "(") depth++;
      if (sql[j] === ")" && --depth < 0) break;
      if (depth || sql[j] !== "for" || sql.slice(j, j + size).join(" ") !== strength) continue;
      if (sql[j + size] !== "of") return j;
      for (let k = j + size + 1; k < sql.length; k += 2) {
        if ([alias, name].includes(sql[k])) return j;
        if (sql[k + 1] !== ",") break;
      }
    }
  }
  return -1;
}

// Any of these locks on a life would put it ahead of the job.
const lockingClauses = ["for no key update", "for update", "for share", "for key share"];

// Read the identity twice. A SELECT that also waits for a row still sees
// the old snapshot. The second reading must start after the last wait.
function authority(sql: string[], file: string, issues: Set<string>) {
  const principal = locks(sql, "principals", file === write ? "for no key update" : "for key share");
  const first = file === write ? principal : locks(sql, "screenings");
  if (principal < 0) issues.add("principal lock");
  if (file === decide) {
    const job = locks(sql, "jobs");
    if (first < 0 || job <= first) issues.add("question lock");
    if (principal <= job) issues.add("principal lock");
  }
  const identity = (stmt: string[]) => ["fn_actor", "fn_is_ceo"].every(name =>
    stmt.some((_, i) => call(stmt, i, name)));
  if (!separate(sql.slice(0, sql.lastIndexOf(";", first) + 1), ";").some(identity)) issues.add("actor");
  const after = sql.indexOf(";", principal) + 1;
  const before = sql.lastIndexOf(";", creations(sql)[0]?.start ?? sql.length) + 1;
  if (!after || !separate(sql.slice(after, before), ";").some(identity)) issues.add("actor after wait");
}

export function inspect(file: string, text: string) {
  const issues = new Set<string>();
  const names = file + " " + text;
  if (/\b(?:fn_order_screened|fn_screen_keep|ruling_terms_effect_check|screening_rulings_term_check)\b/i.test(names) ||
      /\bscreenings_(?:company|client|job|job_own|job_client|source)_fkey\b/i.test(names) ||
      /\bscreenings_(?:message_idx|one_brief_idx|follows_fkey|kind_key|what_check|shape_check)\b/i.test(names)) issues.add("removed");
  if (file.endsWith(".json")) {
    const rows = JSON.parse(text);
    if (/\/(rulings|ruling_terms)\.json$/.test(file) && (!Array.isArray(rows) || rows.length)) issues.add("seed");
    if (Array.isArray(rows) && rows.some(r => r && typeof r === "object" &&
        (("withdraws" in r && "key" in r && "reach" in r) ||
         ("phrase" in r && "match" in r)))) issues.add("seed");
    return [...issues];
  }
  // Even the writer's file must not install data before or after its
  // dollar-quoted function definition.
  if (file === write && creations(tokens(text)).some(row => ["rulings", "ruling_terms"].includes(row.table))) {
    issues.add("seed");
  }
  scan(file, text, issues);
  const sql = body(text);
  const direct = creations(sql).map(w => w.table);
  for (const [table, doors] of writers) {
    if (doors.includes(file) && !direct.includes(table)) issues.add("missing " + table);
  }
  const uses = (name: string) => sql.findIndex((_, i) => call(sql, i, name));
  if (file === write || file === decide) authority(sql, file, issues);
  const fields: [string, number][] = file === write ? [["covers", 3], ["phrases", 7]]
    : file === report ? [["about", 5]] : file === decide ? [["words", 3]] : [];
  for (const [field, n] of fields) {
    if (!checked(sql, file.slice(10, -4), field, n)) issues.add("net " + field);
  }
  if ([order, report, read].includes(file)) {
    const job = locks(sql, "jobs");
    if (job < 0 || uses("fn_run_may_act") < job) issues.add("job lock");
    if (lockingClauses.some(mode => locks(sql, "engines", mode) >= 0)) issues.add("engine lock");
  }
  if (file === screen) {
    if (uses("fn_rulings_in_force") < 0) issues.add("in force");
    if (!sql.some((word, i) => ["from", "join", ",", "table"].includes(word) &&
        relation(sql, i + 1).table === "ruling_terms")) issues.add("terms");
  }
  if (file === read && uses("fn_screen") < 0) issues.add("marks");
  if (file === report && uses("fn_screen") < 0 && uses("rulings_read") < 0) issues.add("marks");
  if (file === open) {
    // No quoted sample or late query can stand in for the test. The
    // runtime cases distinguish own/client, absence and withdrawal.
    const first = creations(sql)[0]?.start ?? sql.length;
    const before = sql.slice(0, first);
    const asks = (name: string) => before.some((_, i) => call(before, i, name));
    if (!(asks("fn_rulings_in_force") && before.includes("reach")) &&
        !(asks("fn_screen") && before.includes("reaches"))) {
      issues.add("reach before insert");
    }
  }
  return [...issues];
}

// Project only the routine name into the first-form reader. Escape its old
// name first so a different function cannot supply the evidence.
function signed(text: string) {
  return firstForms(text.replaceAll("fn_book_signed", "unused_book_guard")
    .replaceAll("fn_ruling_signed", "fn_book_signed"));
}

export function review(files: Map<string, string>) {
  const prior = birth(files);
  const missing = prior.missing.concat(required.filter(f => !files.get(f)?.trim()));
  const issues = prior.issues.concat([...files].flatMap(([file, text]) =>
    file.endsWith(".json") && !text.trim() ? [] : inspect(file, text).map(i => file + ": " + i)));
  const a = signed(files.get(migration) ?? ""), b = signed(files.get(guard) ?? "");
  if (a.length !== 1 || b.length !== 1 || a[0] !== b[0]) issues.push("fn_ruling_signed first form");
  return { missing, issues };
}

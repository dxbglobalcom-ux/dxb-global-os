// Piece 21 §5 L. As in the law's reading, follow direct SQL targets in the
// chain files, including quoted bodies. No inference through a view or code
// constructed at runtime. The house forbids built SQL in a function file.
export const migration = "schema/0017-runs-and-the-claim.sql";
export const required = [
  migration,
  ...[
    "engine_start", "engine_sweep", "run_claim", "run_renew", "run_end", "attempt_start",
    "attempt_end", "call_start", "call_end", "fn_run_may_act", "fn_run_over",
    "fn_event", "job_transition", "part_transition",
  ].map((name) => "functions/" + name + ".sql"),
];

const writers = new Map([
  ["runs.insert", ["functions/run_claim.sql"]],
  ["runs.ended_at", ["functions/fn_run_over.sql"]],
  ["runs.outcome", ["functions/fn_run_over.sql"]],
  ["parts.attempts", ["functions/fn_run_over.sql", "functions/part_transition.sql"]],
  ["parts.status", ["functions/part_transition.sql"]],
  ["parts.status_event_id", ["functions/part_transition.sql"]],
  ["jobs.status", ["functions/job_transition.sql"]],
  ["jobs.status_event_id", ["functions/job_transition.sql"]],
  ["jobs.waits_on", ["functions/job_transition.sql"]],
]);

const word = /[a-zA-Z_\u0080-\uffff][a-zA-Z0-9_$\u0080-\uffff]*/y;
const dollar = /\$(?:[a-zA-Z_\u0080-\uffff][a-zA-Z0-9_\u0080-\uffff]*)?\$/y;

// A string is one atom in the enclosing statement. Its content is a
// separate stream, so a comment or semicolon there cannot hide the next SET.
function lex(text: string) {
  const tokens: string[] = [];
  const strings: { at: number; body: string }[] = [];
  const literal = (body: string) => {
    strings.push({ at: tokens.length, body });
    tokens.push("?");
  };
  let i = 0;
  while (i < text.length) {
    if (/\s/.test(text[i])) { i++; continue; }
    if (text.startsWith("--", i)) {
      while (i < text.length && !/[\r\n]/.test(text[i])) i++;
      continue;
    }
    if (text.startsWith("/*", i)) {
      let depth = 1;
      i += 2;
      while (depth && i < text.length) {
        if (text.startsWith("/*", i)) { depth++; i += 2; }
        else if (text.startsWith("*/", i)) { depth--; i += 2; }
        else i++;
      }
      continue;
    }
    dollar.lastIndex = i;
    const tag = dollar.exec(text)?.[0];
    if (tag) {
      i += tag.length;
      const end = text.indexOf(tag, i);
      literal(text.slice(i, end < 0 ? undefined : end));
      i = end < 0 ? text.length : end + tag.length;
      continue;
    }
    const escaped = /^[Ee]'/.test(text.slice(i, i + 2));
    if (escaped) i++;
    if (/^[Uu]&"/.test(text.slice(i, i + 3))) {
      tokens.push('U&"');
      i += 2;
    }
    const quote = text[i];
    if (quote === '"' || quote === "'") {
      let value = "";
      i++;
      while (i < text.length) {
        const c = text[i++];
        if (c === quote) {
          if (text[i] !== quote) break;
          i++;
        }
        value += escaped && c === "\\" && i < text.length ? text[i++] : c;
      }
      if (quote === "'") literal(value);
      else tokens.push('"' + value);
      continue;
    }
    word.lastIndex = i;
    const name = word.exec(text)?.[0];
    if (name) {
      tokens.push(name.replace(/[A-Z]/g, (letter) => letter.toLowerCase()));
      i += name.length;
    } else tokens.push(text[i++]);
  }
  return { tokens, strings };
}

const nameOf = (token = "") => token.replace(/^"/, "");

function nesting(token: string) {
  if (["(", "[", "case"].includes(token)) return 1;
  if ([")", "]", "end"].includes(token)) return -1;
  return 0;
}

// A SET arm ends before its WHERE, RETURNING, FROM or the next MERGE
// branch. Record just the left side, including multi-column assignments.
function assignments(sql: string[], at: number, table: string, found: Set<string>) {
  let target = true;
  let depth = 0;
  for (let i = at; i < sql.length; i++) {
    const t = sql[i];
    if (!depth && ["where", "returning", "when", ")", ";"].includes(t)) break;
    if (!depth && t === "from" && sql[i - 1] !== "distinct") break;
    depth += nesting(t);
    if (!depth && t === "=") target = false;
    if (!depth && t === ",") target = true;
    const field = table + "." + nameOf(t);
    if (target && writers.has(field) && field !== "runs.insert") found.add(field);
  }
}

function inspectStatement(sql: string[], start: number, found: Set<string>) {
  const verb = sql[start];
  let at = start + 1;
  if (verb === "insert" || verb === "merge") {
    if (sql[at++] !== "into") return;
  } else if (verb === "copy") {
    if (sql[at] === "binary") at++;
  } else if (verb !== "update") return;

  if (sql[at] === "only") at++;
  const wrapped = sql[at] === "(";
  if (wrapped) at++;
  const names = [nameOf(sql[at++])];
  while (sql[at] === ".") {
    names.push(nameOf(sql[at + 1]));
    at += 2;
  }
  const table = names.at(-1)!;
  if (!["jobs", "parts", "runs"].includes(table)) return;
  if (names.length > 1 && names.at(-2) !== "os") return;
  if (wrapped) at++;

  if (verb === "insert" && table === "runs") found.add("runs.insert");
  let depth = 0;
  for (; at < sql.length && sql[at] !== ";"; at++) {
    const t = sql[at];
    depth += nesting(t);
    if (depth < 0) break;
    if (depth) continue;
    if (verb === "copy") {
      if (table === "runs" && t === "from") found.add("runs.insert");
      if (t === "from" || t === "to") break;
    }
    if (verb === "merge" && table === "runs" && sql[at - 1] === "then" && t === "insert") {
      found.add("runs.insert");
    }
    if (t === "set" && (verb === "update" || sql[at - 1] === "update")) {
      assignments(sql, at + 1, table, found);
      if (verb === "update") break;
    }
  }
}

function scan(text: string, file: string, found: Set<string>, backfill: boolean) {
  const { tokens, strings } = lex(text);
  const local = new Set<string>();
  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i];
    inspectStatement(tokens, i, local);
    if (token === 'U&"') found.add(token);
    if (!file.startsWith("functions/")) continue;
    if (token === "execute" && tokens[i + 1] !== "on") found.add(token);
    const name = nameOf(token);
    if (["format", "query_to_xml", "ts_stat"].includes(name) && tokens[i + 1] === "(" &&
        (tokens[i - 1] !== "." || nameOf(tokens[i - 2]) === "pg_catalog")) found.add(name + "(");
  }
  // 0017 must give standing rows zero and three (decision 7). It can
  // initialize the column by DDL or DML. M checks the upgraded values.
  if (backfill) local.delete("parts.attempts");
  for (const effect of local) found.add(effect);
  for (const { at, body } of strings) {
    if (/\b(update|insert|merge|copy|execute|as|do|query_to_xml|format|ts_stat)\b|u&"/i.test(body)) {
      scan(body, file, found, backfill && tokens[at - 1] === "do");
    }
  }
}

export function inspect(file: string, text: string) {
  const found = new Set<string>();
  scan(text, file, found, file === migration);
  const offences = [...found].filter((effect) => !writers.get(effect)?.includes(file));
  return { found, offences };
}

export function review(files: Map<string, string>) {
  const missing = required.filter((file) => !files.get(file)?.trim());
  const issues: string[] = [];
  for (const [file, text] of files) {
    const { found, offences } = inspect(file, text);
    for (const issue of offences) issues.push(file + " writes or uses " + issue);
    for (const [field, allowed] of writers) {
      if (allowed.includes(file) && !found.has(field)) issues.push(file + " missing " + field);
    }
  }
  return { missing, issues };
}

// Direct SQL, including quoted bodies. No inference through views or runtime
// construction. Token and relation rules follow the desk and run readers.
const writers = {
  memory_proposals: "memory_propose", memory_entries: "memory_decide",
  memory_decisions: "memory_decide", memory_reads: "memory_recall",
};
const tables = Object.keys(writers);
const vocabulary = "memory_kinds";
const readers = ["memory_propose", "memory_decide", "memory_recall", "fn_memory_last"];
export const required = [
  "schema/0019-memory.sql", "reference/memory_kinds.json", "reference/event_types.json",
  ...[...readers, "fn_memory_in_force", "fn_looks_secret"].map(n => "functions/" + n + ".sql"),
];

// Same token boundaries as the runs reading. Keep literals out of the
// enclosing statement so a string cannot supply an apparent job lock.
const word = /[a-zA-Z_\u0080-\uffff][a-zA-Z0-9_$\u0080-\uffff]*/y;
const dollar = /\$(?:[a-zA-Z_\u0080-\uffff][a-zA-Z0-9_\u0080-\uffff]*)?\$/y;

// A string is one atom in the enclosing statement. Its content is a
// separate stream, so a comment or semicolon there cannot hide the next write.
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
    } else if (text[i] === "$" && /[0-9]/.test(text[i + 1])) {
      const n = /^\$[0-9]+/.exec(text.slice(i))![0];
      tokens.push(n);
      i += n.length;
    } else tokens.push(text[i++]);
  }
  return { tokens, strings };
}

const nameOf = (token = "") => token.replace(/^"/, "");

function relation(sql: string[], at: number) {
  if (sql[at] === "only") at++;
  const wrapped = sql[at] === "(";
  if (wrapped) at++;
  const names = [nameOf(sql[at++])];
  while (sql[at] === ".") {
    names.push(nameOf(sql[at + 1]));
    at += 2;
  }
  if (wrapped && sql[at] === ")") at++;
  if (sql[at] === "*") at++;
  const table = names.length === 1 || names.at(-2) === "os" ? names.at(-1)! : "";
  return { table, at };
}

function writes(sql: string[], i: number, found: Set<string>) {
  const verb = nameOf(sql[i++]);
  switch (verb) {
    case "insert":
    case "merge":
      if (sql[i++] !== "into") return;
      break;
    case "delete":
      if (sql[i++] !== "from") return;
      break;
    case "update":
      break;
    case "truncate":
      if (sql[i] === "table") i++;
      break;
    case "copy":
      if (sql[i] === "binary") i++;
      break;
    default: return;
  }
  while (i < sql.length) {
    const { table, at } = relation(sql, i);
    if (tables.includes(table) || table === vocabulary) {
      if (verb === "copy") {
        const direction = sql.slice(at).find(t => ["from", "to", ";"].includes(t));
        if (direction !== "from") return;
      }
      found.add(table);
      if (verb === "insert" || verb === "merge") found.add("creates " + table);
    }
    if (verb !== "truncate" || sql[at] !== ",") break;
    i = at + 1;
  }
}

function qualified(sql: string[], index: number) {
  return sql[index - 1] !== "." || nameOf(sql[index - 2]) === "os";
}

// Look for the job and the locking clause in the same statement. An
// OF-list on a join must include the job, by its alias when present.
function locksJob(sql: string[], from: number) {
  const { table, at } = relation(sql, from + 1);
  if (table !== "jobs") return false;
  const alias = sql[at] === "as" ? nameOf(sql[at + 1])
    : ["where", "for", "join", "on", "inner", "left", "right", "cross", ",", ")"].includes(sql[at])
      ? "jobs" : nameOf(sql[at]);
  let depth = 0;
  for (let i = at; i < sql.length; i++) {
    if (sql[i] === "(") depth++;
    if (sql[i] === ")") depth--;
    if (depth < 0 || sql[i] === ";") break;
    if (depth > 0) continue;
    if (sql[i] === "union") break;
    if (sql[i] !== "for" || sql.slice(i, i + 4).join(" ") !== "for no key update") continue;
    if (sql[i + 4] !== "of") return true;
    for (let j = i + 5; j < sql.length; j += 2) {
      if (nameOf(sql[j]) === alias) return true;
      if (sql[j + 1] !== ",") break;
    }
  }
  return false;
}

function callAt(sql: string[], i: number, name: string) {
  return nameOf(sql[i]) === name && qualified(sql, i) && sql[i + 1] === "(";
}
function close(sql: string[], i: number) {
  let level = 1;
  while (++i < sql.length) {
    if (sql[i] === "(") level++;
    if (sql[i] === ")" && --level === 0) break;
  }
  return i;
}

function scan(text: string, fn: boolean, found: Set<string>) {
  const { tokens, strings } = lex(text);
  for (const [i, token] of tokens.entries()) {
    writes(tokens, i, found);
    if (token === 'U&"') found.add("unresolved");
    if (!fn) continue;
    if (nameOf(token) === "memory_proposals" && qualified(tokens, i)) found.add("names proposals");
    if (token === "execute" && tokens[i + 1] !== "on") found.add("unresolved");
    // RAISE formats a diagnostic. EXECUTE and other calls are still checked.
    if (nameOf(token) === "format" && tokens.lastIndexOf("raise", i) > tokens.lastIndexOf(";", i)) continue;
    if (["format", "query_to_xml", "ts_stat"].includes(nameOf(token)) && tokens[i + 1] === "(" &&
        (tokens[i - 1] !== "." || nameOf(tokens[i - 2]) === "pg_catalog")) found.add("unresolved");
  }
  for (const { body } of strings) {
    if (/memory_|\b(update|insert|merge|copy|delete|truncate|execute|as|do|query_to_xml|format|ts_stat)\b|u&"/i.test(body)) {
      scan(body, fn, found);
    }
  }
}

function rowVariable(sql: string[], i: number) {
  const variable = i - (sql[i - 1] === "." ? 3 : 1);
  if (!["declare", ";"].includes(sql[variable - 1])) return;
  if (sql.lastIndexOf("declare", variable) <= sql.lastIndexOf("begin", variable)) return;
  if (sql[i + 1] === ";" || (sql[i + 1] === "%" && sql[i + 2] === "rowtype")) return nameOf(sql[variable]);
}

function touches(sql: string[], i: number) {
  if (!qualified(sql, i) || sql[i + 1] === "%" || (sql[i + 1] === "." && sql[i + 3] === "%")) return false;
  return (tables.includes(nameOf(sql[i])) && !rowVariable(sql, i)) ||
    callAt(sql, i, "fn_memory_last") || callAt(sql, i, "fn_memory_in_force");
}

function order(sql: string[], issues: string[]) {
  const ask = sql.findIndex((_, i) => callAt(sql, i, "fn_run_may_act"));
  const before = sql.slice(0, ask);
  if (ask < 0) issues.push("missing run check");
  if (!before.some((t, i) => ["from", "join", ","].includes(t) && locksJob(before, i))) issues.push("job lock");
  if (before.some((_, i) => touches(before, i))) issues.push("early memory");
}

// Permit qualification by the door, positional arguments and parentheses.
// A mention in a comment, declaration or unrelated call cannot stand in for the test.
function screens(sql: string[], door: string, name: string, position: number) {
  const matches = (word: string) => word === name || word === "$" + position;
  return sql.some((_, i) => {
    if (!callAt(sql, i, "fn_looks_secret")) return false;
    const input = sql.slice(i + 2, close(sql, i + 1)).map(nameOf);
    return input.some((arg, j) => matches(arg) && (input[j - 1] !== "." || input[j - 2] === door));
  });
}

function alias(sql: string[], at: number, fallback: string) {
  if (sql[at] === "as") return nameOf(sql[at + 1]);
  if (!sql[at] || ["where", "on", "join", "left", "inner", "right", "cross", "using", ",", ")", ";", "loop"].includes(sql[at])) {
    return fallback;
  }
  return nameOf(sql[at]);
}

function tableAlias(sql: string[], i: number) {
  const at = i + ([")", "*"].includes(sql[i + 1]) ? 2 : 1);
  return alias(sql, at, nameOf(sql[i]));
}

function equalities(sql: string[]) {
  const terms: [string, string][] = [];
  const s = sql.map(nameOf);
  // Parentheses around a single field do not affect its identity.
  for (let i = 0; i < s.length; i++) {
    if (s[i] !== "(") continue;
    const end = s[i + 2] === "." ? i + 4 : i + 2;
    if (s[end] === ")") {
      s.splice(end, 1);
      s.splice(i, 1);
      i = Math.max(-1, i - 2);
    }
  }
  for (let i = 0; i < s.length; i++) {
    const n = s[i] === "=" ? 1 : s.slice(i, i + 4).join(" ") === "is not distinct from" ? 4 : 0;
    if (!n || ["!", ">", "<", ":"].includes(s[i - 1])) continue;
    const left = s[i - 2] === "." ? s[i - 3] + "." + s[i - 1] : s[i - 1];
    const right = s[i + n + 1] === "." ? s[i + n] + "." + s[i + n + 2] : s[i + n];
    terms.push([left, right], [right, left]);
  }
  return terms;
}

function intoTarget(sql: string[], into: number) {
  return nameOf(sql[into + (sql[into + 1] === "strict" ? 2 : 1)]);
}

// Follow direct joins, named CTEs, FOR records and SELECT INTO targets.
// Runtime cases test which rows actually flow.
function joinsById(sql: string[]) {
  const ids = new Set<string>();
  const sources = new Set<string>();
  for (const [i] of sql.entries()) {
    if (!callAt(sql, i, "fn_memory_in_force")) continue;
    const end = close(sql, i + 1);
    const source = alias(sql, end + 1, "fn_memory_in_force");
    sources.add(source);
    const pre = sql.slice(sql.lastIndexOf(";", i) + 1, i).map(nameOf);
    for (let j = 0; j < pre.length; j++) {
      if (pre[j] === "as" && pre[j + 1] === "(") sources.add(pre[j - 1]);
      if (pre[j] === "for" && pre[j + 2] === "in") sources.add(pre[j + 1]);
      if (pre[j] !== "into") continue;
      const fields = pre.slice(pre.lastIndexOf("select", j) + 1, j);
      const target = intoTarget(pre, j);
      for (let k = 0; k < fields.length; k++) {
        const field = fields[k];
        if (field !== "proposal" && field !== "*") continue;
        const first = fields[k - 1] === "." ? k - 2 : k;
        if (first !== k && fields[first] !== source) continue;
        if (first !== 0 && fields[first - 1] !== ",") continue;
        ids.add(target + ".proposal");
        if (field === "proposal" && first === 0) ids.add(target);
      }
    }
  }
  if (!sources.size) return false;
  ids.add("proposal");
  for (const name of sources) {
    ids.add(name + ".proposal");
    for (const [i, token] of sql.entries()) {
      if (nameOf(token) === name && ["from", "join"].includes(sql[i - 1])) {
        ids.add(alias(sql, i + 1, name) + ".proposal");
      }
    }
  }
  let joined = false;
  for (const [i, token] of sql.entries()) {
    if (nameOf(token) !== "memory_proposals" || !touches(sql, i)) continue;
    if (sql[i + 1] === ".") continue; // table-qualified field
    const a = tableAlias(sql, i);
    const start = sql.lastIndexOf(";", i) + 1;
    const stop = sql.indexOf(";", i);
    const pairs = equalities(sql.slice(start, stop < 0 ? undefined : stop));
    if (!pairs.some(([left, right]) => (left === a + ".id" || left === "id") && ids.has(right))) return false;
    joined = true;
  }
  return joined;
}

// A scope field must come from a memory row. A table alias belongs to
// one statement, while a declared row or SELECT INTO record can outlive it.
function secondScope(sql: string[]) {
  const rows = new Set<string>();
  const column = /^(?:(.+)\.)?(client|company|scope)_id$/;
  for (let start = 0; start < sql.length;) {
    const stop = sql.indexOf(";", start);
    const statement = sql.slice(start, stop < 0 ? undefined : stop);
    const aliases = new Set<string>();
    for (const [i, token] of statement.entries()) {
      if (!["memory_entries", "memory_proposals"].includes(nameOf(token)) || !qualified(statement, i)) continue;
      const variable = rowVariable(sql, start + i);
      if (variable) rows.add(variable);
      else if (statement[i + 1] !== ".") aliases.add(tableAlias(statement, i));
    }
    const into = statement.indexOf("into");
    if (aliases.size && into >= 0 && statement.slice(0, into).includes("select")) {
      rows.add(intoTarget(statement, into));
    }
    for (const [left, right] of equalities(statement)) {
      const field = column.exec(left);
      if (!field) continue;
      const owner = field[1];
      if (owner ? !aliases.has(owner) && !rows.has(owner) : !aliases.size) continue;
      if (/(?:^|[._])(?:client|company|scope)(?:_id)?$|^\$[12]$/.test(right)) return true;
    }
    if (stop < 0) break;
    start = stop + 1;
  }
  return false;
}

function scope(sql: string[], name: string, issues: string[]) {
  if (name !== "fn_memory_last") {
    if (secondScope(sql)) issues.push("second scope");
    return;
  }
  const s = sql.map(nameOf);
  const pairs = equalities(sql);
  const compared = (field: string, arg: string, position: string) => pairs.some(([l, r]) =>
    (l === field || l?.endsWith("." + field)) && (r === arg || r === position || r === name + "." + arg));
  const company = compared("company_id", "company", "$1");
  const client = compared("client_id", "client", "$2");
  const words = s.join(" ");
  const nullSafe = /is not distinct from/.test(words) ||
    (/client_id is (?:not )?null/.test(words) && /(?:client|\$2) is (?:not )?null/.test(words)) ||
    s.includes("coalesce") || s.includes("scope_id");
  const relation = sql.some((t, i) => ["memory_entries", "memory_proposals"].includes(nameOf(t)) && qualified(sql, i));
  if (!relation || !company || !(client || s.includes("scope_id") || s.includes("coalesce")) || !nullSafe) issues.push("scope");
}

export function inspect(file: string, text: string) {
  const fn = file.startsWith("functions/");
  const name = fn ? file.slice(10, -4) : "";
  const found = new Set<string>();
  scan(text, fn, found);
  const issues: string[] = [];
  if (found.has("unresolved")) issues.push("unresolved");
  if (found.has(vocabulary)) issues.push("vocabulary outside reference");
  if (found.has("names proposals") && !readers.includes(name)) issues.push("reader");
  for (const [table, writer] of Object.entries(writers)) {
    if (found.has(table) && name !== writer) issues.push("writer " + table);
  }
  if (!fn) return issues;
  const outer = lex(text);
  const body = outer.strings.find(s => outer.tokens[s.at - 1] === "as");
  const sql = body ? lex(body.body).tokens : outer.tokens;
  const direct = new Set<string>();
  sql.forEach((_, i) => writes(sql, i, direct));
  for (const [table, writer] of Object.entries(writers)) {
    if (name === writer && !direct.has("creates " + table)) issues.push("missing " + table);
  }
  const uses = (target: string) => sql.some((_, i) => callAt(sql, i, target));
  if (name === "memory_propose" || name === "memory_recall") order(sql, issues);
  if (name === "memory_recall" && !joinsById(sql)) issues.push("proposal join");
  if (name === "fn_memory_in_force" && !uses("fn_memory_last")) issues.push("last");
  if (name === "memory_decide") {
    const ceo = sql.findIndex((_, i) => callAt(sql, i, "fn_is_ceo"));
    if (ceo < 0 || sql.slice(0, ceo).some((_, i) => touches(sql, i)) || !uses("fn_actor")) issues.push("decider");
  }
  if (name === "memory_propose" || name === "memory_decide") {
    if (!uses("fn_memory_last")) issues.push("last");
    const inputs: [string, number][] = name === "memory_decide" ? [["reason", 3]] : [["key", 4], ["headline", 7], ["body", 8]];
    for (const [field, n] of inputs) if (!screens(sql, name, field, n)) issues.push("net " + field);
  }
  if (readers.includes(name) || name === "fn_memory_in_force" || found.has("names proposals") ||
      sql.some(t => nameOf(t) === "memory_entries")) scope(sql, name, issues);
  return issues;
}

export function review(files: Map<string, string>) {
  const missing = required.filter(file => !files.get(file)?.trim());
  const issues = [...files].flatMap(([file, text]) => file.endsWith(".sql")
    ? inspect(file, text).map(issue => file + ": " + issue) : []);
  return { missing, issues };
}

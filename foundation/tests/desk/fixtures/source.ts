// Direct targets in both chain directories. As in runs, inspect quoted SQL too.
// A view or code assembled at runtime cannot be resolved by this reading.
export const writer = "functions/fn_desk_write.sql";
export const readers = ["desk_read", "desk_open", "desk_headlines"].map(name => "functions/" + name + ".sql");
export const doors = [...readers, "functions/desk_write.sql"];
export const required = ["schema/0018-the-desk.sql", writer, ...doors];
const tables = ["desk_entries", "desk_inputs", "desk_reads"];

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
  const verb = sql[i++];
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
    if (tables.includes(table)) {
      if (verb === "copy") {
        const direction = sql.slice(at).find(t => ["from", "to", ";"].includes(t));
        if (direction !== "from") return;
      }
      found.add(table);
    }
    if (verb !== "truncate" || sql[at] !== ",") break;
    i = at + 1;
  }
}

function scan(text: string, file: string, found: Set<string>) {
  const { tokens, strings } = lex(text);
  for (const [i, token] of tokens.entries()) {
    writes(tokens, i, found);
    if (token === 'U&"') found.add(token);
    if (!file.startsWith("functions/")) continue;
    if (token === "execute" && tokens[i + 1] !== "on") found.add(token);
    const name = nameOf(token);
    if (["format", "query_to_xml", "ts_stat"].includes(name) && tokens[i + 1] === "(" &&
        (tokens[i - 1] !== "." || nameOf(tokens[i - 2]) === "pg_catalog")) found.add(name + "(");
  }
  for (const { body } of strings) {
    if (/\b(update|insert|merge|copy|delete|truncate|execute|as|do|query_to_xml|format|ts_stat)\b|u&"/i.test(body)) {
      scan(body, file, found);
    }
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

function order(file: string, text: string) {
  const { tokens, strings } = lex(text);
  const body = strings.find(s => tokens[s.at - 1] === "as");
  const sql = body ? lex(body.body).tokens : tokens;
  const asks = sql.findIndex((t, i) => nameOf(t) === "fn_run_may_act" &&
    qualified(sql, i) && sql[i + 1] === "(");
  const firstDesk = sql.findIndex((t, i) => qualified(sql, i) &&
    (tables.includes(nameOf(t)) && sql[i + 1] !== "%" && !(sql[i + 1] === "." && sql[i + 3] === "%") ||
     nameOf(t) === "fn_desk_write" && sql[i + 1] === "(" && file !== writer));
  if (file !== writer && asks < 0) return "missing fn_run_may_act";
  if (firstDesk >= 0 && asks >= 0 && firstDesk < asks) return "desk before fn_run_may_act";
  const before = sql.slice(0, file === writer ? firstDesk : asks);
  if (!before.some((t, i) => ["from", "join", ","].includes(t) && locksJob(before, i))) {
    return "missing prior job lock";
  }
}

export function inspect(file: string, text: string) {
  const found = new Set<string>();
  scan(text, file, found);
  const allowed = file === writer ? ["desk_entries", "desk_inputs"] : readers.includes(file) ? ["desk_reads"] : [];
  const offences = [...found].filter(item => !allowed.includes(item));
  for (const table of allowed) if (!found.has(table)) offences.push("missing " + table);
  if (file === writer || doors.includes(file)) {
    const error = order(file, text);
    if (error) offences.push(error);
  }
  return offences;
}

export function review(files: Map<string, string>) {
  const missing = required.filter(file => !files.get(file)?.trim());
  const issues = [...files].flatMap(([file, text]) => inspect(file, text).map(issue => file + ": " + issue));
  return { missing, issues };
}

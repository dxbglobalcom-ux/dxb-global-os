import { close, equalities } from "../../memory/fixtures/comparisons.ts";
import { creations, relation, separate } from "./files-sql.ts";

function alias(sql: string[], at: number, fallback: string) {
  if (sql[at] === "as") return sql[at + 1];
  return !sql[at] || ["where", "into", "for", "on", "join", "left", "right", "inner", "cross",
    "full", "using", "order", "group", ",", "(", ")", ";"].includes(sql[at]) ? fallback : sql[at];
}

function sources(sql: string[]) {
  return sql.flatMap((word, i) => {
    if (!["from", "join"].includes(word)) return [];
    const { table, at } = relation(sql, i + 1);
    return [{ table, name: alias(sql, at, table), at, start: i }];
  });
}

function unwrapped(sql: string[]): string[] {
  return sql[0] === "(" && close(sql, 0) === sql.length - 1 ? unwrapped(sql.slice(1, -1)) : sql;
}

// Trace only the giver column, not the actor passed to fn_event or the master
// selected in the same function. The three runtime branches judge the values.
type Origin = "ceo" | "contact";
type Bindings = Map<string, Set<Origin>>;

function bind(bindings: Bindings, key: string, origins: Set<Origin>) {
  if (!origins.size) return;
  bindings.set(key, new Set([...bindings.get(key) ?? [], ...origins]));
}

function principals(sql: string[]) {
  const values: Bindings = new Map();
  for (const { table, name, at } of sources(sql)) {
    if (table !== "principals") continue;
    const tests = sql.slice(at);
    const matches = (field: string, key: string) => field === key || field === name + "." + key;
    const origins = new Set<Origin>();
    if (tests.some((word, i) => word === "is_ceo" && (tests[i - 1] !== "." || tests[i - 2] === name) &&
        !["false", "not"].includes(tests[i + 2]) && tests[i - (tests[i - 1] === "." ? 3 : 1)] !== "not")) {
      origins.add("ceo");
    }
    const contact = equalities(tests, "join").some(([field, value]) => matches(field, "contact_id") &&
      !matches(value, "contact_id") && !["actor", "job_open.actor", "$1", "source", "job_open.source", "$4", "null"].includes(value));
    if (contact || tests.join(" ").includes("using ( contact_id )")) origins.add("contact");
    for (const id of ["id", name + ".id", "*", name + ".*", name]) bind(values, id, origins);
  }
  return values;
}

function resolve(expression: string[], bindings: Bindings, local: Bindings): Set<Origin> {
  const expr = unwrapped(expression);
  if (expr[0] === "select") return resolve(expr.slice(1, expr.indexOf("from")), bindings, principals(expr));
  if (expr[0] === "case") {
    const arms: string[][] = [];
    for (let i = 0; i < expr.length; i++) {
      if (!["then", "else"].includes(expr[i])) continue;
      const start = ++i;
      while (i < expr.length && !["when", "else", "end"].includes(expr[i])) i++;
      arms.push(expr.slice(start, i));
      i--;
    }
    return alternatives(arms, bindings, local);
  }
  if (expr[0] === "coalesce" && expr[1] === "(") return alternatives(separate(expr.slice(2, -1)), bindings, local);
  if (expr.includes("actor") || expr.includes("$1")) return new Set();
  const key = expr.join("");
  return local.get(key) ?? bindings.get(key) ?? new Set();
}

function alternatives(arms: string[][], bindings: Bindings, local: Bindings) {
  const result = new Set<Origin>();
  for (const arm of arms) {
    const origins = resolve(arm, bindings, local);
    if (!origins.size) return new Set<Origin>();
    for (const origin of origins) result.add(origin);
  }
  return result;
}

// An unresolved assignment invalidates any earlier evidence for this variable.
// Resolved reads accumulate the two alternatives of the giver branch.
function assign(bindings: Bindings, key: string, origins: Set<Origin>) {
  if (origins.size) bind(bindings, key, origins);
  else bindings.delete(key);
}

function remember(sql: string[], bindings: Bindings) {
  const local = principals(sql);
  const select = sql.indexOf("select");
  const into = sql.indexOf("into", select);
  if (select >= 0 && into >= 0) {
    const from = sql.indexOf("from", select);
    const offset = into + (sql[into + 1] === "strict" ? 2 : 1);
    // PL/pgSQL permits INTO immediately after SELECT, before the projection.
    let stop = offset + 1;
    while (sql[stop] === "." || sql[stop] === ",") stop += 2;
    const targets = separate(sql.slice(offset, stop));
    const first = into === select + 1 ? stop : select + 1;
    const last = [from, into].filter(i => i >= first);
    const fields = separate(sql.slice(first, Math.min(sql.length, ...last)));
    const values = fields.map(field => resolve(field, bindings, local));
    for (const [index, target] of targets.entries()) {
      const key = target.join("");
      const origins = values[index] ?? new Set<Origin>();
      assign(bindings, key, origins);
      assign(bindings, key + ".id", origins);
    }
  }
  for (const [i, token] of sql.entries()) {
    if (token !== ":=" && !(token === "=" && (i === 1 || ["then", "else", "begin"].includes(sql[i - 2])))) continue;
    const key = sql.slice(sql[i - 2] === "." ? i - 3 : i - 1, i).join("");
    const origins = resolve(sql.slice(i + 1), bindings, local);
    assign(bindings, key, origins);
  }
}

function giverExpressions(sql: string[], at: number) {
  if (sql[at] === "as") at += 2;
  // 0016 fixes the physical order for INSERT with no column list.
  let index = 7;
  if (sql[at] === "(") {
    const end = close(sql, at);
    index = separate(sql.slice(at + 1, end)).findIndex(col => col[0] === "giver_id");
    at = end + 1;
  }
  const values = sql.findIndex((t, i) => i >= at && ["values", "select"].includes(t));
  if (index < 0 || values < 0) return [];
  const result: string[][] = [];
  if (sql[values] === "values") {
    let open = values + 1;
    while (sql[open] === "(") {
      const end = close(sql, open);
      result.push(separate(sql.slice(open + 1, end))[index] ?? []);
      if (sql[end + 1] !== ",") break;
      open = end + 2;
    }
  } else {
    let end = values + 1;
    while (end < sql.length && !["from", "returning", "on"].includes(sql[end])) {
      if (sql[end] === "(") end = close(sql, end);
      end++;
    }
    result.push(separate(sql.slice(values + 1, end))[index] ?? []);
  }
  return result;
}

export function giverRead(sql: string[]) {
  const bindings: Bindings = new Map();
  const used = new Set<Origin>();
  for (const statement of separate(sql, ";")) {
    remember(statement, bindings);
    for (const { table, at, start } of creations(statement)) {
      if (table !== "jobs") continue;
      const offset = statement[start] === "merge" ? statement.indexOf("insert", at) + 1 : at;
      const expressions = giverExpressions(statement, offset);
      if (!expressions.length) return false;
      for (const expr of expressions) {
        const origins = resolve(expr, bindings, new Map());
        if (!origins.size) return false;
        for (const origin of origins) used.add(origin);
      }
    }
  }
  return used.size === 2;
}

// Sibling subqueries can trade places. Each inherits outer aliases but
// numbers its own self-joins independently of every other condition.
function normaliseAliases(query: string[], outer = new Map<string, string>()): string[] {
  const aliases = new Map(outer);
  const positions = new Set<number>();
  const names = [...query];
  const nested = new Map<number, number>();
  for (let i = 0; i < query.length; i++) {
    if (query[i] === "(" && query[i + 1] === "select") {
      const end = close(query, i);
      nested.set(i, end);
      i = end;
    } else if (query[i] === "from" || query[i] === "join") {
      const { table, at: afterName } = relation(query, i + 1);
      if (!table) continue;
      // A set-returning function declares its alias after the arguments.
      // Leave the arguments themselves in the predicate comparison.
      const at = query[afterName] === "(" ? close(query, afterName) + 1 : afterName;
      const name = alias(query, at, table);
      let label = table;
      for (let n = 2; [...aliases.values()].includes(label); n++) label = table + "#" + n;
      aliases.set(name, label);
      if (name !== table) positions.add(at + Number(query[at] === "as"));
    }
  }
  for (let i = 0; i < query.length; i++) {
    const end = nested.get(i);
    if (end !== undefined) {
      names.splice(i + 1, end - i - 1, ...normaliseAliases(query.slice(i + 1, end), aliases));
      i = end;
    } else if (query[i + 1] === "." || positions.has(i)) {
      names[i] = aliases.get(query[i]) ?? query[i];
    }
  }
  return names;
}

// Compare the two eligibility tests, ignoring the second read's single
// candidate restriction, projection, order, grouping and limit. Keep literal
// values, nested tests and JOIN conditions. Aliases may differ across reads.
function conditions(query: string[], later: boolean) {
  const names = normaliseAliases(query);
  const terms: string[] = [];
  let start = -1;
  let cases = 0;
  for (let i = 0; i <= names.length; i++) {
    const word = names[i];
    if (word === "(") { i = close(names, i); continue; }
    if (word === "case") cases++;
    if (word === "end") cases--;
    if (cases) continue;
    const end = !word || [";", ")", "group", "order", "limit", "for", "offset"].includes(word);
    const begin = ["where", "on", "using"].includes(word);
    if (!end && !begin && !["and", "inner", "left", "join", "right", "cross", "full"].includes(word)) continue;
    if (start >= 0) {
      const test = unwrapped(names.slice(start, i));
      const restriction = later && /^(?:jobs \. id = (?:[\w$]+ \. )?[\w$]+|(?:[\w$]+ \. )?[\w$]+ = jobs \. id)$/.test(test.join(" ")) &&
        !test.includes("parts");
      if (!restriction) terms.push(test.join(" "));
    }
    if (end) break;
    if (word === "join") {
      const kind = ["left", "right", "cross", "full"].includes(names[i - 1]) ? names[i - 1] : "inner";
      terms.push(kind + " join " + relation(query, i + 1).table);
    }
    start = begin || word === "and" ? i + 1 : -1;
  }
  return terms.sort();
}

// A worker list or a list of books may be supplied by a CTE. Its tests
// count too, even though its WHERE lies outside the candidate's WHERE.
function definitions(sql: string[], start: number, query: string[]) {
  const found: string[] = [];
  const inputs = new Set(sources(query).map(s => s.table));
  for (let i = start - 1; i >= 0 && sql[i] !== ";"; i--) {
    if (sql[i] !== "as" || !inputs.has(sql[i - 1])) continue;
    let open = i + 1;
    if (sql[open] === "not") open++;
    if (sql[open] === "materialized") open++;
    if (sql[open] !== "(") continue;
    const sub = sql.slice(open + 1, close(sql, open));
    for (const { table } of sources(sub)) inputs.add(table);
    found.push(sql[i - 1] + " " + sub.join(" "));
  }
  return found;
}

function candidateReads(sql: string[], later: boolean) {
  const predicates: string[][] = [];
  for (const { table, start } of sources(sql)) {
    if (!["jobs", "parts"].includes(table) || sql[start] !== "from") continue;
    let end = start;
    for (; end < sql.length && ![")", ";", "order", "group", "limit"].includes(sql[end]); end++) {
      if (sql[end] === "(") end = close(sql, end);
    }
    const query = sql.slice(start, end);
    if (!sources(query).some(s => s.table === (table === "jobs" ? "parts" : "jobs"))) continue;
    predicates.push([...conditions(query, later), ...definitions(sql, start, query)].sort());
  }
  return predicates;
}

export function sameCandidates(sql: string[]) {
  const lock = sql.findIndex((word, i) => word === "for" && sql.slice(i, i + 4).join(" ") === "for no key update" &&
    sources(sql.slice(sql.lastIndexOf(";", i) + 1, i)).some(s => s.table === "jobs"));
  const asksNeeds = (words: string[]) => words.some((word, i) => word === "fn_needs_unmet" && words[i + 1] === "(" &&
    (words[i - 1] !== "." || words[i - 2] === "os"));
  if (lock < 0) return false;
  const first = sql.slice(0, lock), second = sql.slice(lock);
  if (!asksNeeds(first) || !asksNeeds(second)) return false;
  const before = candidateReads(first, false);
  const after = candidateReads(second, true);
  return before.length === 1 && after.length === 1 && before[0].some(t => /\bbook_id\b/.test(t)) &&
    JSON.stringify(before) === JSON.stringify(after);
}

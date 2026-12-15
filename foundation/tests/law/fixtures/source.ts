import { builtAtRunTime, verbsWriting } from "../../tells/fixtures/reading-a-function-file.ts";

export const schema = "schema/0016-jobs-parts-and-the-law.sql";
export const guard = "functions/fn_moved.sql";
export const doors = { jobs: "functions/job_transition.sql", parts: "functions/part_transition.sql" };
export const required = [schema, guard, doors.jobs, doors.parts, "functions/fn_event.sql"];
export const words = [
  "job.routed", "job.working", "job.waiting", "job.delivered", "job.closed", "job.cancelled", "job.failed",
  "part.ready", "part.working", "part.waiting", "part.done", "part.failed", "part.blocked",
];

// Piece 19's reader supplies the ban on built SQL and the event-write test.
// Here we also need the assignment targets, string values and byte spans.
type Token = { value: string; start: number; end: number; literal?: string; dollar?: boolean };
const word = /[a-zA-Z_\u0080-\uffff][a-zA-Z_0-9$\u0080-\uffff]*/y;
const tag = /\$(?:[a-zA-Z_\u0080-\uffff][a-zA-Z_0-9\u0080-\uffff]*)?\$/y;

function tokens(source: string): Token[] {
  const result: Token[] = [];
  let pos = 0;
  while (pos < source.length) {
    const start = pos;
    if (/\s/.test(source[pos])) { pos++; continue; }
    if (source.startsWith("--", pos)) {
      while (pos < source.length && !/[\n\r]/.test(source[pos])) pos++;
      continue;
    }
    if (source.startsWith("/*", pos)) {
      let depth = 1;
      pos += 2;
      while (depth && pos < source.length) {
        if (source.startsWith("/*", pos)) { depth++; pos += 2; }
        else if (source.startsWith("*/", pos)) { depth--; pos += 2; }
        else pos++;
      }
      continue;
    }
    tag.lastIndex = pos;
    const delimiter = tag.exec(source)?.[0];
    if (delimiter) {
      pos += delimiter.length;
      const close = source.indexOf(delimiter, pos);
      const literal = source.slice(pos, close < 0 ? undefined : close);
      pos = close < 0 ? source.length : close + delimiter.length;
      result.push({ value: "?", start, end: pos, literal, dollar: true });
      continue;
    }
    const prefix = /^(?:[EeNn]|[Uu]&)(?=')/.exec(source.slice(pos, pos + 3))?.[0].toLowerCase();
    if (prefix) pos += prefix.length;
    const quote = source[pos];
    if (quote === "'" || quote === '"') {
      pos++;
      let content = "";
      while (pos < source.length) {
        const c = source[pos++];
        if (c === quote) {
          if (source[pos] !== quote) break;
          pos++;
        }
        if (prefix === "e" && c === "\\" && pos < source.length) {
          const escape = /^(?:x[\da-f]{1,2}|u[\da-f]{4}|U[\da-f]{8}|[0-7]{1,3})/i.exec(source.slice(pos))?.[0];
          if (escape) {
            const octal = /^\d/.test(escape);
            content += String.fromCodePoint(parseInt(octal ? escape : escape.slice(1), octal ? 8 : 16));
            pos += escape.length;
          } else content += source[pos++];
        } else content += c;
      }
      if (prefix === "u&") content = content.replace(/\\(\+[\da-f]{6}|[\da-f]{4})/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)));
      if (quote === '"') result.push({ value: content, start, end: pos });
      else result.push({ value: "?", start, end: pos, literal: content });
      continue;
    }
    word.lastIndex = pos;
    const name = word.exec(source)?.[0];
    const value = name ? name.replace(/[A-Z]/g, (c) => c.toLowerCase()) : source[pos];
    pos += value.length;
    result.push({ value, start, end: pos });
  }
  return result;
}

export function firstForms(text: string): string[] {
  const list = tokens(text);
  const forms: string[] = [];
  for (let i = 0; i < list.length; i++) {
    if (list[i].value !== "create") continue;
    const start = i + (list[i + 1]?.value === "or" && list[i + 2]?.value === "replace" ? 3 : 1);
    if (list.slice(start, start + 6).map((t) => t.value).join(" ") !== "function os . fn_moved ( )") continue;
    for (let j = start + 6; j < list.length && list[j].value !== ";"; j++) {
      if (!list[j].dollar) continue;
      forms.push(text.slice(list[start].start, list[j].end));
      break;
    }
  }
  return forms;
}

type Table = keyof typeof doors;
const protectedColumns: Record<Table, string[]> = { jobs: ["status", "waits_on", "status_event_id"], parts: ["status", "status_event_id"] };

// Bind a SET to its target, including an UPDATE arm of MERGE or ON CONFLICT.
// Ignore occurrences in conditions, RHS expressions and RETURNING.
function assignments(run: string[], at: number, table: Table, found: Set<string>) {
  let target = true;
  let depth = 0;
  for (let i = at; i < run.length; i++) {
    const token = run[i];
    if (depth === 0 && [";", "where", "returning", "when", ")"].includes(token)) break;
    if (!depth && token === "from" && run[i - 1] !== "distinct") break;
    if (token === "(" || token === "[" || token === "case") depth++;
    if (token === ")" || token === "]" || token === "end") depth--;
    if (!depth && token === "=") target = false;
    if (!depth && token === ",") target = true;
    if (target && protectedColumns[table].includes(token)) found.add(table + "." + token);
  }
}

function writes(run: string[], found: Set<string>) {
  for (let i = 0; i < run.length; i++) {
    const verb = run[i];
    if (!["update", "insert", "merge"].includes(verb)) continue;
    let j = i + 1;
    if (verb !== "update" && run[j++] !== "into") continue;
    if (run[j] === "only") j++;
    const wrapped = run[j] === "(";
    if (wrapped) j++;
    const names = [run[j++]];
    while (run[j] === ".") { names.push(run[j + 1]); j += 2; }
    const table = names.at(-1);
    if (table !== "jobs" && table !== "parts") continue;
    if (names.length > 1 && names.at(-2) !== "os") continue;
    if (wrapped) j++;
    let depth = 0;
    for (; j < run.length && run[j] !== ";"; j++) {
      if (run[j] === "(") depth++;
      if (run[j] === ")") depth--;
      if (depth < 0) break;
      if (depth || run[j] !== "set") continue;
      if (verb !== "update" && run[j - 1] !== "update") continue;
      assignments(run, j + 1, table, found);
      if (verb === "update") break;
    }
  }
}

const eventWord = new RegExp("(?<![a-z0-9_.])(" + words.map((s) => s.replace(".", "[.]")).join("|") + ")(?![a-z0-9_.])", "g");

// A bare name may resolve to the writer too. Skip only a signature,
// never the rest of the statement or the body of the writer itself.
function callsWriter(run: string[], at: number) {
  if (run[at] !== "fn_event" || run[at + 1] !== "(") return false;
  if (run[at - 1] === "." && run[at - 2] !== "os") return false;
  let start = at;
  while (run[start - 1] === ".") start -= 2;
  if (run[start - 1] === "function") return false;
  return !(run[start - 3] === "function" && run[start - 2] === "if" && run[start - 1] === "exists");
}

function inspect(source: string, found: Set<string>, checkCalls: boolean) {
  const list = tokens(source);
  const run = list.map((t) => t.value);
  writes(run, found);
  for (let i = 0; i < list.length; i++) {
    const t = list[i];
    if (checkCalls && callsWriter(run, i)) {
      const first = list[i + 2];
      if (first?.literal === undefined || source[first.start] !== "'" || run[i + 3] !== ",") {
        found.add("fn_event requires a plain literal");
      }
    }
    if (t.literal === undefined) continue;
    let text = t.literal;
    // A SQL body is code: a comment in it is still a comment.
    if (t.dollar && (run[i - 1] === "as" || run[i - 1] === "do" || /\b(begin|select|update|insert|merge)\b/i.test(text) && text.includes(";"))) {
      inspect(text, found, checkCalls);
      continue;
    }
    // Test the literal itself and each constant join before a variable
    // or a further literal can hide a family. A sentence that ends in
    // "job." builds no word and is left alone.
    for (let next = i + 1; ; next++) {
      const family = /^(?:job|part)\.$/i.exec(text);
      if (family) found.add(family[0].toLowerCase());
      if (run[next] === "|" && run[next + 1] === "|") next += 2;
      if (list[next]?.literal === undefined) break;
      text += list[next].literal;
    }
    for (const match of text.matchAll(eventWord)) found.add(match[1]);
    if (/\b(update|insert|merge)\b/i.test(text) || ["as", "do"].includes(run[i - 1])) inspect(text, found, checkCalls);
  }
}

export function offences(path: string, text: string) {
  const found = new Set<string>();
  inspect(text, found, path !== doors.jobs && path !== doors.parts);
  const errors: string[] = [];
  for (const item of found) {
    const table = item.split(".")[0];
    const permitted = table === "jobs" || table === "job" ? doors.jobs : doors.parts;
    if (path !== permitted) errors.push(item);
  }
  if (path.startsWith("functions/")) errors.push(...builtAtRunTime(text));
  else {
    if (/[uU]&"/.test(text)) errors.push('U&"');
    for (const verb of verbsWriting(text, ["os", "events"])) errors.push(verb + " os.events");
  }
  return errors;
}

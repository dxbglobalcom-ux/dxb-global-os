// Direct SQL, also inside quoted bodies. Keep literal values for the two
// candidate predicates, and byte spans for the guard's first definition.
import { close } from "../../memory/fixtures/comparisons.ts";

const token = /\s+|--[^\r\n]*|\/\*|\$(?:[a-z_\u0080-\uffff][a-z_0-9\u0080-\uffff]*)?\$|\$\d+|u&"|(?:e|n|u&)?'|"|[a-z_\u0080-\uffff][a-z_$0-9\u0080-\uffff]*|\d+|:=|<>|!=|./iy;
type Atom = { word: string; start: number; end: number; literal?: string };
function lex(text: string) {
  const result: Atom[] = [];
  let i = 0;
  while (i < text.length) {
    token.lastIndex = i;
    const start = i;
    const raw = token.exec(text)![0];
    i += raw.length;
    if (/^(?:\s|--)/.test(raw)) continue;
    if (raw === "/*") {
      let depth = 1;
      while (i < text.length && depth) {
        if (text.startsWith("/*", i)) { depth++; i += 2; }
        else if (text.startsWith("*/", i)) { depth--; i += 2; }
        else i++;
      }
      continue;
    }
    if (raw.startsWith("$") && raw.endsWith("$") && raw.length > 1) {
      const stop = text.indexOf(raw, i);
      const literal = text.slice(i, stop < 0 ? undefined : stop);
      i = stop < 0 ? text.length : stop + raw.length;
      result.push({ word: "'" + literal, start, end: i, literal });
      continue;
    }
    const quote = raw.at(-1)!;
    if (quote === "'" || quote === '"') {
      let value = "";
      while (i < text.length) {
        const c = text[i++];
        if (c === quote) {
          if (text[i] !== quote) break;
          i++;
        }
        if (c === "\\" && /^e/i.test(raw) && i < text.length) {
          const hex = /^(?:x[\da-f]{1,2}|u[\da-f]{4}|U[\da-f]{8}|[0-7]{1,3})/i.exec(text.slice(i))?.[0];
          if (!hex) value += text[i++];
          else {
            const octal = /^\d/.test(hex);
            value += String.fromCodePoint(parseInt(octal ? hex : hex.slice(1), octal ? 8 : 16));
            i += hex.length;
          }
        } else value += c;
      }
      if (quote === "'") result.push({ word: "'" + value, start, end: i, literal: value });
      else result.push({ word: raw.length > 1 ? 'U&"' : value, start, end: i });
      continue;
    }
    result.push({ word: raw.replace(/[A-Z]/g, c => c.toLowerCase()), start, end: i });
  }
  return result;
}

export function firstForms(text: string) {
  const atoms = lex(text);
  const words = atoms.map(a => a.word);
  const forms: string[] = [];
  for (const [i, atom] of atoms.entries()) {
    if (atom.word !== "function" || !["create", "replace"].includes(words[i - 1])) continue;
    if (words.slice(i + 1, i + 6).join(" ") !== "os . fn_book_signed ( )") continue;
    const body = atoms.find((a, n) => n > i && (a.word === ";" || (a.literal !== undefined && words[n - 1] === "as")));
    if (body?.literal && text[body.start] === "$") forms.push(text.slice(atom.start, body.end));
  }
  return forms;
}

export function body(text: string) {
  const atoms = lex(text);
  const quoted = atoms.find((a, i) => a.literal !== undefined && atoms[i - 1]?.word === "as");
  return (quoted ? lex(quoted.literal!) : atoms).map(a => a.word);
}

export function relation(sql: string[], at: number) {
  if (sql[at] === "only") at++;
  const wrapped = sql[at] === "(";
  if (wrapped) at++;
  const names = [sql[at++]];
  while (sql[at] === ".") {
    names.push(sql[at + 1]);
    at += 2;
  }
  if (wrapped && sql[at] === ")") at++;
  if (sql[at] === "*") at++;
  const table = names.length === 1 || names.at(-2) === "os" ? names.at(-1)! : "";
  return { table, at };
}

export function separate(sql: string[], separator = ",") {
  const chunks: string[][] = [];
  let start = 0;
  let square = 0;
  for (let i = 0; i < sql.length; i++) {
    if (sql[i] === "(") i = close(sql, i);
    else if (sql[i] === "[") square++;
    else if (sql[i] === "]") square--;
    else if (!square && sql[i] === separator) {
      chunks.push(sql.slice(start, i));
      start = i + 1;
    }
  }
  chunks.push(sql.slice(start));
  return chunks;
}

// COPY ... TO, MERGE with only UPDATE/DELETE, lookups, references and
// declarations make no row. A nested INSERT in a writable CTE does.
export function creations(sql: string[]) {
  const writes: { table: string; start: number; at: number }[] = [];
  for (const [start, verb] of sql.entries()) {
    if (!["insert", "merge", "copy"].includes(verb)) continue;
    let next = start + 1;
    if (verb === "copy") {
      if (sql[next] === "binary") next++;
      if (sql[next] === "(") continue;
    } else if (sql[next++] !== "into") continue;
    const { table, at } = relation(sql, next);
    if (verb !== "insert") {
      let creates = false;
      for (let i = at; i < sql.length && ![";", ")"].includes(sql[i]); i++) {
        if (sql[i] === "(") i = close(sql, i);
        else if (verb === "copy" && ["to", "from"].includes(sql[i])) {
          creates = sql[i] === "from";
          break;
        } else if (verb === "merge" && sql[i] === "insert" && sql[i - 1] === "then") creates = true;
      }
      if (!creates) continue;
    }
    writes.push({ table, start, at });
  }
  return writes;
}

export function allTargets(text: string, found = new Set<string>()) {
  const atoms = lex(text);
  const sql = atoms.map(a => a.word);
  for (const { table } of creations(sql)) found.add(table);
  for (const { literal } of atoms) {
    if (literal && /\b(insert|merge|copy|as|do)\b/i.test(literal)) allTargets(literal, found);
  }
  return found;
}

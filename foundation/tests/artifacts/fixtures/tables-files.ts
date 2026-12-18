import { body, creations, relation, separate } from "../../birth/fixtures/files-sql.ts";

export const migration = "schema/0022-what-a-job-makes.sql";
export const path = (door: string) => "functions/" + door + ".sql";
export const writers = new Map([
  ["artifacts", "artifact_put"], ["artifact_checks", "artifact_check"], ["asks", "artifact_ask"],
  ["ask_versions", "artifact_ask"], ["choices", "choice_decide"], ["approvals", "fn_approval_give"],
  ["verdicts", "verdict_write"],
]);
export const answering = ["choice_decide", "verdict_write", "fn_approval_give", "screen_decide", "action_decide"];
export const required = [migration, "reference/event_types.json", ...[
  "artifact_put", "artifact_open", "artifacts_read", "artifact_check", "artifact_ask", "choice_decide",
  "verdict_write", "fn_approval_give", "fn_artifacts", "fn_gate_met", "fn_answers_write",
  "job_transition", "part_transition", "fn_part_open", "fn_run_over", "needs_sweep", "call_start",
  "action_decide", "fn_client_reply_verify", "fn_correction_write",
  "fn_answers", "screen_decide", "desk_write", "fn_desk_write", "desk_open", "desk_read", "desk_headlines",
].map(path)];
export const events = ["artifact.added", "artifact.checked", "choice.asked", "choice.answered",
  "approval.asked", "approval.answered", "verdict.given"];

function tokens(text: string) {
  let tag = "$q$";
  while (text.includes(tag)) tag = "$q" + tag.slice(1);
  return body("as " + tag + text + tag);
}

function call(s: string[], i: number, name: string) {
  return s[i] === name && s[i + 1] === "(" && (s[i - 1] !== "." || s[i - 2] === "os");
}

function closes(s: string[], at: number) {
  let count = 0;
  for (let j = at; j < s.length; j++) {
    if (s[j] === "(") count++;
    if (s[j] === ")" && --count === 0) return j;
  }
  return s.length;
}

// The desk writer is generic. An answer must originate at the single
// caller that supplies its kind. Also follow literal assignments and
// named arguments. A computed value still needs the worker probes.
function answers(s: string[], aliases: Set<string>) {
  for (const [i, t] of s.entries()) {
    if (t === ":=" && aliases.has(s[i + 1])) aliases.add(s[i - 1]);
    if (call(s, i, "fn_desk_write")) {
      const args = separate(s.slice(i + 2, closes(s, i + 1)));
      const kind = args.find(arg => arg[0] === "kind" && ["=", ":="].includes(arg[1])) ?? args[5];
      if (kind?.some(a => aliases.has(a))) return true;
    }
  }
  return false;
}

// A nested string may hide a write but cannot satisfy a positive test.
// Read metadata only as metadata, never as the next statement's prefix.
function writes(file: string, text: string, issues: Set<string>) {
  const aliases = new Set(["'answer"]);
  const target = (table: string) => {
    const owner = writers.get(table);
    if (owner && path(owner) !== file) issues.add("writer " + table);
    if (table === "desk_entries" && ![path("fn_desk_write"), path("fn_answers_write")].includes(file)) {
      issues.add("writer desk_entries");
    }
  };
  for (const s of separate(tokens(text), ";")) {
    if (["grant", "revoke"].includes(s[0]) || (s[0] === "comment" && s[1] === "on")) continue;
    for (const row of creations(s)) target(row.table);
    if (answers(s, aliases) && file !== path("fn_answers_write")) issues.add("answer writer");
    for (const [i, t] of s.entries()) {
      if (t.startsWith("'") && /\b(?:insert|update|delete|merge|truncate|copy|execute|fn_desk_write|fn_answers_write)\b/i.test(t)) {
        writes(file, t.slice(1), issues);
      }
      if (t === 'U&"' || (t === "execute" && !["on", "function", "procedure"].includes(s[i + 1]) &&
          (file.startsWith("functions/") || file >= migration))) issues.add("unresolved");
      if (call(s, i, "fn_answers_write") && !answering.map(path).includes(file) && file !== path("fn_answers_write")) {
        issues.add("answer caller");
      }
      let at = i + 1;
      if (t === "delete" && s[at] === "from" || t === "merge" && s[at] === "into") at++;
      else if (t === "truncate") {
        if (s[at] === "table") at++;
      } else if (t !== "update") continue;
      while (at < s.length) {
        const row = relation(s, at);
        target(row.table);
        if (t !== "truncate" || s[row.at] !== ",") break;
        at = row.at + 1;
      }
    }
  }
}

function lockIndex(stmts: string[][], table: string, clause = "for no key update") {
  return stmts.findIndex(s => s.some((t, i) => {
    if (!["from", "join", ","].includes(t)) return false;
    const r = relation(s, i + 1);
    if (r.table !== table) return false;
    const alias = s[r.at + Number(s[r.at] === "as")];
    let depth = 0;
    for (let n = r.at; n < s.length; n++) {
      if (s[n] === "(") depth++;
      if (s[n] === ")" && --depth < 0) break;
      if (depth || s[n] !== "for") continue;
      const end = n + clause.split(" ").length;
      if (s.slice(n, end).join(" ") !== clause) continue;
      if (s[end] !== "of") return true;
      for (let j = end + 1; j < s.length; j += 2) {
        if ([table, alias].includes(s[j])) return true;
        if (s[j + 1] !== ",") break;
      }
    }
    return false;
  }));
}

const has = (name: string) => (s: string[]) => s.some((_, i) => call(s, i, name));
export const callsAnswerWriter = (text: string) => has("fn_answers_write")(body(text));
const actor = (s: string[]) => has("fn_actor")(s) && has("fn_is_ceo")(s);
const fields: Record<string, [string, number][]> = {
  artifact_put: [["name", 2], ["about", 4]], artifact_check: [["words", 4]],
  artifact_ask: [["about", 3]], choice_decide: [["words", 3]], verdict_write: [["words", 5]],
  fn_approval_give: [["words", 5]], fn_correction_write: [["words", 4]], action_decide: [["words", 4]],
};

function screened(stmts: string[][], name: string, position: number) {
  const aliases = new Set([name, "$" + position]);
  for (const s of stmts) {
    for (const [i, t] of s.entries()) {
      if ((t === ":=" || t === "=" && i === 1) && s.slice(i + 1).some(a => aliases.has(a))) aliases.add(s[i - 1]);
      if (t === "into" && s.slice(0, i).some(a => aliases.has(a))) aliases.add(s[i + Number(s[i + 1] === "strict") + 1]);
      if (t === "for" || t === "foreach") {
        if (s.slice(i + 2, s.indexOf("loop", i)).some(a => aliases.has(a))) aliases.add(s[i + 1]);
      }
      if (call(s, i, "fn_looks_secret") && s.slice(i + 2, closes(s, i + 1)).some(a => aliases.has(a))) return true;
    }
  }
  return false;
}

export function inspect(file: string, text: string) {
  const issues = new Set<string>();
  if (file.endsWith(".json")) {
    if ([...writers.keys(), "desk_entries"].some(t => file === "reference/" + t + ".json")) issues.add("seed");
    if (file === "reference/event_types.json") {
      const words = JSON.parse(text).map((r: { slug: string }) => r.slug);
      for (const slug of events) if (words.filter((s: string) => s === slug).length !== 1) issues.add(slug);
    }
    return [...issues];
  }
  writes(file, text, issues);
  const door = file.startsWith("functions/") ? file.slice(10, -4) : "";
  const sql = body(text);
  const stmts = separate(sql, ";");
  const inserted = creations(sql).map(w => w.table);
  for (const [table, writer] of writers) {
    if (door === writer && !inserted.includes(table)) issues.add("missing " + table);
  }
  if (answering.includes(door) && !has("fn_answers_write")(sql)) issues.add("answer missing");
  if (door === "fn_answers_write") {
    if (!has("fn_answers")(sql)) issues.add("answer reading");
    if (!inserted.includes("desk_entries") && !answers(sql, new Set(["'answer"]))) issues.add("answer missing");
  }
  if (door === "fn_desk_write" && stmts.some(s => creations(s).some(r => r.table === "desk_entries") &&
      s.includes("'answer"))) issues.add("answer writer");
  for (const [field, n] of fields[door] ?? []) {
    if (!screened(stmts, field, n)) issues.add("net " + field);
  }
  const job = lockIndex(stmts, "jobs");
  if (["artifact_open", "artifacts_read", "artifact_check", "artifact_put", "artifact_ask"].includes(door)) {
    if (job < 0 || stmts.findIndex(has("fn_run_may_act")) <= job) issues.add("job lock");
    for (const mode of ["for update", "for no key update", "for share", "for key share"]) {
      if (["runs", "engines"].some(t => {
        const lock = lockIndex(stmts, t, mode);
        return lock >= 0 && lock <= job;
      })) issues.add("early lock");
    }
  }
  if (door === "choice_decide" || door === "verdict_write") {
    const first = door === "choice_decide" ? lockIndex(stmts, "asks") : job;
    const last = lockIndex(stmts, "principals", "for key share");
    const write = stmts.findIndex(s => creations(s).length > 0);
    if (first < 0 || (door === "choice_decide" && first >= job) || job < 0 || last <= job) issues.add("lock order");
    if (!stmts.slice(0, first).some(actor) || !stmts.slice(last + 1, write).some(actor)) issues.add("right");
  }
  if (door === "fn_approval_give" || door === "fn_correction_write") {
    const source = lockIndex(stmts, "message_sources"), question = lockIndex(stmts, "asks");
    if (source < 0 || question <= source || job <= question) issues.add("lock order");
    const verify = stmts.findIndex(has("fn_client_reply_verify"));
    const write = stmts.findIndex(s => creations(s).length > 0 || has("fn_approval_give")(s));
    if (verify <= job || verify >= write) issues.add("reply verification");
  }
  if (door === "fn_client_reply_verify") {
    // All mutable rights and the confirmed delivery must be read together.
    const required = ["contact_authorities", "contacts", "relationships", "channel_uses",
      "job_births", "ask_versions", "artifacts", "delivery_receipts", "action_requests", "asks"];
    if (!stmts.some(s => required.every(table => s.some((t, i) =>
      ["from", "join", ","].includes(t) && relation(s, i + 1).table === table)))) issues.add("one reading");
  }
  return [...issues];
}

export function review(files: Map<string, string>) {
  return {
    missing: required.filter(f => !files.get(f)?.trim()),
    issues: [...files].flatMap(([f, text]) => text.trim() ? inspect(f, text).map(i => f + ": " + i) : []),
  };
}

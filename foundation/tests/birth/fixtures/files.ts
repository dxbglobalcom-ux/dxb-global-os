import { inspect as memory, required as memoryFiles } from "../../memory/fixtures/source.ts";
import { allTargets, body, creations, firstForms, relation, separate } from "./files-sql.ts";
import { giverRead, sameCandidates } from "./files-questions.ts";

export const migration = "schema/0020-the-birth.sql";
export const guard = "functions/fn_book_signed.sql";
export const open = "functions/job_open.sql";
export const part = "functions/fn_part_open.sql";
export const claim = "functions/run_claim.sql";
export const card = "functions/fn_client_card.sql";
const recall = "functions/memory_recall.sql";

export const required = [
  ...memoryFiles, migration, guard, open, part, card, claim,
  "functions/fn_needs_unmet.sql", "functions/needs_sweep.sql", "functions/job_transition.sql",
  "functions/fn_desk_write.sql", "functions/desk_read.sql", "functions/desk_headlines.sql",
];

const creators = new Map([
  ["jobs", open], ["job_births", open], ["parts", part], ["part_dependencies", part],
]);

function cardQuery(sql: string[]) {
  const calls = sql.flatMap((word, i) => word === "fn_memory_in_force" && sql[i + 1] === "(" &&
    (sql[i - 1] !== "." || sql[i - 2] === "os") ? [i] : []);
  if (calls.length !== 1) return false;
  const reads = separate(sql, ";").filter(s => s.some((t, i) => ["from", "join", ","].includes(t) &&
    relation(s, i + 1).table === "memory_proposals"));
  return reads.length === 1 && reads[0].includes("fn_memory_in_force");
}

export function inspect(file: string, text: string) {
  // Reuse the memory rules unchanged, widening one reader only. Reuse
  // recall's join test independently of its run guards and reading log.
  const issues = memory(file, text).filter(issue => file !== card || issue !== "reader");
  const sql = body(text);
  if (file === card) {
    if (memory(recall, text).includes("proposal join")) issues.push("proposal join");
    if (!cardQuery(sql)) issues.push("one in-force reading");
  }
  const targets = allTargets(text);
  const direct = creations(sql).map(w => w.table);
  for (const [table, writer] of creators) {
    if (file !== writer && targets.has(table)) issues.push("creator " + table);
    if (file === writer && !direct.includes(table)) issues.push("missing " + table);
  }
  if (file === open && !giverRead(sql)) issues.push("giver");
  if (file === claim && !sameCandidates(sql)) issues.push("candidate tests");
  return issues;
}

export function review(files: Map<string, string>) {
  const missing = required.filter(file => !files.get(file)?.trim());
  const issues = [...files].flatMap(([file, text]) => file.endsWith(".sql")
    ? inspect(file, text).map(issue => file + ": " + issue) : []);
  const first = firstForms(files.get(migration) ?? "");
  const later = firstForms(files.get(guard) ?? "");
  if (first.length !== 1 || later.length !== 1 || first[0] !== later[0]) issues.push("fn_book_signed first form");
  return { missing, issues };
}

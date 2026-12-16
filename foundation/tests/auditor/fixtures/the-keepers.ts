/** os.fn_keep's refusal as db/functions/fn_keep.sql words it: the table it keeps and the statement refused. */
const keptBy = (table: string, statement: "UPDATE" | "DELETE" | "TRUNCATE"): string => `23001 os.fn_keep: os.${table} keeps what is written: ${statement} is refused`;

// The first keeper reached at each depth of TRUNCATE CASCADE. Among siblings the earlier table wins:
// events predates jobs. A cycle through status_event_id need not be followed past the first refusal.
const REACHING_A_KEEPER = {
  agents: "parts",
  books: "jobs",
  clients: "events",
  companies: "events",
  departments: "parts",
  event_types: "events",
  job_types: "jobs",
  memory_kinds: "memory_proposals",
  model_makers: "run_attempts",
  models: "run_attempts",
  parties: "events",
  principals: "events",
  relationship_kinds: "events",
  relationships: "events",
  seat_roles: "parts",
  tools: "tool_calls",
};

/** Statements the keeper refuses even where no row matches. */
const kept = (table: string) => ({ DELETE: keptBy(table, "DELETE"), TRUNCATE: keptBy(table, "TRUNCATE") });

const keptWhole = (table: string) => ({ ...kept(table), UPDATE: keptBy(table, "UPDATE") });

export const KEPT_FROM_ITS_OWNER: Readonly<Record<string, Partial<Record<"UPDATE" | "DELETE" | "TRUNCATE", string>>>> = {
  "os.alerts": kept("alerts"),
  "os.desk_entries": keptWhole("desk_entries"),
  "os.desk_inputs": keptWhole("desk_inputs"),
  "os.desk_reads": keptWhole("desk_reads"),
  "os.engines": kept("engines"),
  "os.events": keptWhole("events"),
  "os.jobs": kept("jobs"),
  "os.memory_decisions": keptWhole("memory_decisions"),
  "os.memory_entries": keptWhole("memory_entries"),
  "os.memory_proposals": keptWhole("memory_proposals"),
  "os.memory_reads": keptWhole("memory_reads"),
  "os.part_dependencies": keptWhole("part_dependencies"),
  "os.parts": kept("parts"),
  "os.run_attempts": kept("run_attempts"),
  "os.runs": kept("runs"),
  "os.tool_calls": kept("tool_calls"),
  ...Object.fromEntries(Object.entries(REACHING_A_KEEPER).map(([table, first]) => [`os.${table}`, { TRUNCATE: keptBy(first, "TRUNCATE") }])),
};

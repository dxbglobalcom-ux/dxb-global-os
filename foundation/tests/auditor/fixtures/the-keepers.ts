/** os.fn_keep's refusal as db/functions/fn_keep.sql words it: the table it keeps and the statement refused. */
const keptBy = (table: string, statement: "UPDATE" | "DELETE" | "TRUNCATE"): string => `23001 os.fn_keep: os.${table} keeps what is written: ${statement} is refused`;

// The first keeper reached at each depth of TRUNCATE CASCADE. Among siblings the earlier table wins:
// events predates jobs, and book_tools predates both. A party now reaches message_sources directly.
// A cycle through status_event_id need not be followed past the first refusal.
const REACHING_A_KEEPER = {
  agents: "parts",
  books: "book_tools",
  channel_kinds: "message_sources",
  channel_uses: "job_births",
  channels: "message_sources",
  clients: "events",
  companies: "events",
  contact_authorities: "job_births",
  contacts: "events",
  departments: "parts",
  event_types: "events",
  job_types: "jobs",
  memory_kinds: "memory_proposals",
  model_makers: "run_attempts",
  models: "run_attempts",
  parties: "message_sources",
  platforms: "message_sources",
  principals: "events",
  relationship_kinds: "events",
  relationships: "events",
  seat_roles: "book_tools",
  tools: "book_tools",
};

/** Statements the keeper refuses even where no row matches. */
const kept = (table: string) => ({ DELETE: keptBy(table, "DELETE"), TRUNCATE: keptBy(table, "TRUNCATE") });

const keptWhole = (table: string) => ({ ...kept(table), UPDATE: keptBy(table, "UPDATE") });

export const KEPT_FROM_ITS_OWNER: Readonly<Record<string, Partial<Record<"UPDATE" | "DELETE" | "TRUNCATE", string>>>> = {
  "os.alerts": kept("alerts"),
  "os.approvals": keptWhole("approvals"),
  "os.artifact_checks": keptWhole("artifact_checks"),
  "os.artifacts": keptWhole("artifacts"),
  "os.ask_versions": keptWhole("ask_versions"),
  "os.asks": keptWhole("asks"),
  "os.book_tools": keptWhole("book_tools"),
  "os.choices": keptWhole("choices"),
  "os.deals": kept("deals"),
  "os.desk_entries": keptWhole("desk_entries"),
  "os.desk_inputs": keptWhole("desk_inputs"),
  "os.desk_reads": keptWhole("desk_reads"),
  "os.engines": kept("engines"),
  "os.events": keptWhole("events"),
  "os.job_births": keptWhole("job_births"),
  "os.jobs": kept("jobs"),
  "os.memory_decisions": keptWhole("memory_decisions"),
  "os.memory_entries": keptWhole("memory_entries"),
  "os.memory_proposals": keptWhole("memory_proposals"),
  "os.memory_reads": keptWhole("memory_reads"),
  "os.message_sources": keptWhole("message_sources"),
  "os.part_dependencies": keptWhole("part_dependencies"),
  "os.parts": kept("parts"),
  "os.ruling_terms": keptWhole("ruling_terms"),
  "os.rulings": keptWhole("rulings"),
  "os.run_attempts": kept("run_attempts"),
  "os.runs": kept("runs"),
  "os.screening_answers": keptWhole("screening_answers"),
  "os.screening_rulings": keptWhole("screening_rulings"),
  "os.screenings": keptWhole("screenings"),
  "os.tool_calls": kept("tool_calls"),
  "os.verdicts": keptWhole("verdicts"),
  ...Object.fromEntries(Object.entries(REACHING_A_KEEPER).map(([table, first]) => [`os.${table}`, { TRUNCATE: keptBy(first, "TRUNCATE") }])),
};

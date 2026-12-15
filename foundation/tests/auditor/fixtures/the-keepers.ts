/** os.fn_keep's refusal as db/functions/fn_keep.sql words it: the table it keeps and the statement refused. */
const keptBy = (table: string, statement: "UPDATE" | "DELETE" | "TRUNCATE"): string => `23001 os.fn_keep: os.${table} keeps what is written: ${statement} is refused`;

// The first keeper reached at each depth of TRUNCATE CASCADE. Among siblings the earlier table wins:
// events predates jobs. A cycle through status_event_id need not be followed past the first refusal.
const REACHING_THE_LOG = {
  agents: "parts",
  books: "jobs",
  clients: "events",
  companies: "events",
  departments: "parts",
  event_types: "events",
  job_types: "jobs",
  parties: "events",
  principals: "events",
  relationship_kinds: "events",
  relationships: "events",
  seat_roles: "parts",
};

/** Statements the keeper refuses even where no row matches. */
const kept = (table: string) => ({ DELETE: keptBy(table, "DELETE"), TRUNCATE: keptBy(table, "TRUNCATE") });

export const KEPT_FROM_ITS_OWNER: Readonly<Record<string, Partial<Record<"UPDATE" | "DELETE" | "TRUNCATE", string>>>> = {
  "os.alerts": kept("alerts"),
  "os.events": { ...kept("events"), UPDATE: keptBy("events", "UPDATE") },
  "os.jobs": kept("jobs"),
  "os.part_dependencies": { ...kept("part_dependencies"), UPDATE: keptBy("part_dependencies", "UPDATE") },
  "os.parts": kept("parts"),
  ...Object.fromEntries(Object.entries(REACHING_THE_LOG).map(([table, first]) => [`os.${table}`, { TRUNCATE: keptBy(first, "TRUNCATE") }])),
};

// Independent expected names. Starting at jobs, parts or events reaches
// the same cycle. A desk reference joins that cycle at 0023.
const earlier = [
  "os.alerts", "os.approvals", "os.artifact_checks", "os.artifacts", "os.ask_versions",
  "os.asks", "os.choices", "os.desk_entries", "os.desk_inputs", "os.desk_reads",
  "os.events", "os.job_births", "os.jobs", "os.memory_decisions", "os.memory_entries",
  "os.memory_proposals", "os.memory_reads", "os.part_dependencies", "os.parts", "os.run_attempts",
  "os.runs", "os.screening_answers", "os.screening_rulings", "os.screenings", "os.tool_calls",
  "os.verdicts",
];
const current = [
  ...earlier,
  "os.action_requests", "os.action_voids", "os.correction_inputs", "os.correction_returns", "os.delivery_faults",
  "os.delivery_reads", "os.delivery_receipts", "os.job_completion_terms", "os.job_completions", "os.job_corrections",
  "os.outbox", "os.program_executions", "os.program_inputs", "os.releases", "os.reply_dispositions",
  "os.reply_holds",
];

export const jobCascade = (outward: boolean): readonly string[] => outward ? current : earlier;

export function truncateStartingAt(table: string): string {
  const first = "os." + table;
  if (!current.includes(first)) throw new Error("unexpected cascade root " + table);
  return "truncate " + [first, ...current.filter(t => t !== first)].join(", ");
}

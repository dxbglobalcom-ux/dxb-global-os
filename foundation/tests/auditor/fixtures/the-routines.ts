/** A function of the three schemas: its name, its bare name as a refusal names it, its argument types. All twenty-seven are os_owner's. */
export type Routine = { name: string; bare: string; args: readonly string[] };

/** The twenty-seven functions (real.snapshot.txt, `function` lines): only input arguments belong to the signature. */
export const FUNCTIONS: readonly Routine[] = [
  { name: "os.attempt_end", bare: "attempt_end", args: ["uuid", "text", "text", "bigint", "bigint", "bigint", "bigint", "numeric", "text"] },
  { name: "os.attempt_start", bare: "attempt_start", args: ["uuid", "uuid", "uuid"] },
  { name: "os.broadcast", bare: "broadcast", args: ["text", "text", "jsonb"] },
  { name: "os.call_end", bare: "call_end", args: ["uuid", "text", "text"] },
  { name: "os.call_start", bare: "call_start", args: ["uuid", "uuid"] },
  { name: "os.engine_start", bare: "engine_start", args: [] },
  { name: "os.engine_sweep", bare: "engine_sweep", args: ["bigint"] },
  { name: "os.fn_actor", bare: "fn_actor", args: [] },
  { name: "os.fn_event", bare: "fn_event", args: ["text", "uuid", "uuid", "uuid", "uuid", "uuid", "uuid", "jsonb", "boolean"] },
  { name: "os.fn_fixed", bare: "fn_fixed", args: [] },
  { name: "os.fn_is_ceo", bare: "fn_is_ceo", args: [] },
  { name: "os.fn_keep", bare: "fn_keep", args: [] },
  { name: "os.fn_look", bare: "fn_look", args: ["text"] },
  { name: "os.fn_moved", bare: "fn_moved", args: [] },
  { name: "os.fn_run_may_act", bare: "fn_run_may_act", args: ["uuid"] },
  { name: "os.fn_run_over", bare: "fn_run_over", args: ["uuid", "text"] },
  { name: "os.job_transition", bare: "job_transition", args: ["uuid", "text", "uuid", "text", "uuid"] },
  { name: "os.liveness_beat", bare: "liveness_beat", args: [] },
  { name: "os.part_transition", bare: "part_transition", args: ["uuid", "text", "uuid", "uuid"] },
  { name: "os.run_claim", bare: "run_claim", args: ["text", "bigint"] },
  { name: "os.run_end", bare: "run_end", args: ["uuid", "text"] },
  { name: "os.run_renew", bare: "run_renew", args: ["uuid"] },
  { name: "os_clock.create_queue", bare: "create_queue", args: ["text", "jsonb"] },
  { name: "os_clock.delete_queue", bare: "delete_queue", args: ["text"] },
  { name: "os_clock.job_table_format", bare: "job_table_format", args: ["text", "text"] },
  { name: "os_clock.job_table_run", bare: "job_table_run", args: ["text", "text", "text"] },
  { name: "os_clock.job_table_run_async", bare: "job_table_run_async", args: ["text", "integer", "text", "text", "text"] },
];

/** A function as a statement names it with its arguments: `os.broadcast(text, text, jsonb)`. */
export const signatureOf = (routine: Routine): string => `${routine.name}(${routine.args.join(", ")})`;

/** A function of the three schemas: its name, its bare name as a refusal names it, its argument types. All fifty-six are os_owner's. */
export type Routine = { name: string; bare: string; args: readonly string[] };

/** The fifty-six functions (real.snapshot.txt, `function` lines): only input arguments belong to the signature. */
export const FUNCTIONS: readonly Routine[] = [
  { name: "os.attempt_end", bare: "attempt_end", args: ["uuid", "text", "text", "bigint", "bigint", "bigint", "bigint", "numeric", "text"] },
  { name: "os.attempt_start", bare: "attempt_start", args: ["uuid", "uuid", "uuid"] },
  { name: "os.broadcast", bare: "broadcast", args: ["text", "text", "jsonb"] },
  { name: "os.call_end", bare: "call_end", args: ["uuid", "text", "text"] },
  { name: "os.call_start", bare: "call_start", args: ["uuid", "uuid"] },
  { name: "os.desk_headlines", bare: "desk_headlines", args: ["uuid", "text", "integer"] },
  { name: "os.desk_open", bare: "desk_open", args: ["uuid", "integer"] },
  { name: "os.desk_read", bare: "desk_read", args: ["uuid", "integer"] },
  { name: "os.desk_write", bare: "desk_write", args: ["uuid", "uuid", "text", "uuid", "text", "text", "integer", "boolean", "integer[]", "text[]", "text[]"] },
  { name: "os.engine_start", bare: "engine_start", args: [] },
  { name: "os.engine_sweep", bare: "engine_sweep", args: ["bigint"] },
  { name: "os.fn_actor", bare: "fn_actor", args: [] },
  { name: "os.fn_answers", bare: "fn_answers", args: ["uuid"] },
  { name: "os.fn_book_signed", bare: "fn_book_signed", args: [] },
  { name: "os.fn_client_card", bare: "fn_client_card", args: ["uuid", "uuid"] },
  { name: "os.fn_desk_write", bare: "fn_desk_write", args: ["uuid", "uuid", "uuid", "uuid", "uuid", "text", "uuid", "text", "text", "integer", "boolean", "integer[]", "text[]", "text[]"] },
  { name: "os.fn_event", bare: "fn_event", args: ["text", "uuid", "uuid", "uuid", "uuid", "uuid", "uuid", "jsonb", "boolean"] },
  { name: "os.fn_first_parts", bare: "fn_first_parts", args: ["uuid", "uuid", "uuid", "os.job_type_parts[]", "os.job_type_part_needs[]"] },
  { name: "os.fn_fixed", bare: "fn_fixed", args: [] },
  { name: "os.fn_is_ceo", bare: "fn_is_ceo", args: [] },
  { name: "os.fn_keep", bare: "fn_keep", args: [] },
  { name: "os.fn_look", bare: "fn_look", args: ["text"] },
  { name: "os.fn_looks_secret", bare: "fn_looks_secret", args: ["text"] },
  { name: "os.fn_memory_in_force", bare: "fn_memory_in_force", args: ["uuid", "uuid", "text", "text"] },
  { name: "os.fn_memory_last", bare: "fn_memory_last", args: ["uuid", "uuid", "text", "text"] },
  { name: "os.fn_moved", bare: "fn_moved", args: [] },
  { name: "os.fn_needs_unmet", bare: "fn_needs_unmet", args: ["uuid"] },
  { name: "os.fn_order_screened", bare: "fn_order_screened", args: ["uuid", "uuid", "text", "uuid", "text", "uuid", "uuid", "text", "text", "text", "text", "text", "text", "text", "text[]"] },
  { name: "os.fn_part_open", bare: "fn_part_open", args: ["uuid", "uuid", "uuid", "text", "text", "text", "text", "boolean", "text", "uuid", "uuid", "integer", "uuid[]", "uuid[]"] },
  { name: "os.fn_ruling_signed", bare: "fn_ruling_signed", args: [] },
  { name: "os.fn_rulings_in_force", bare: "fn_rulings_in_force", args: [] },
  { name: "os.fn_run_may_act", bare: "fn_run_may_act", args: ["uuid"] },
  { name: "os.fn_run_over", bare: "fn_run_over", args: ["uuid", "text"] },
  { name: "os.fn_screen", bare: "fn_screen", args: ["text[]", "boolean"] },
  { name: "os.fn_screen_form", bare: "fn_screen_form", args: ["text"] },
  { name: "os.fn_screen_keep", bare: "fn_screen_keep", args: ["text", "text", "bigint", "uuid", "uuid", "uuid", "uuid", "uuid", "text", "uuid", "text", "text", "uuid", "text", "uuid", "uuid[]", "integer[]"] },
  { name: "os.job_open", bare: "job_open", args: ["uuid", "uuid", "text", "uuid", "uuid", "uuid", "uuid", "uuid", "uuid", "text", "text", "timestamp with time zone", "text", "text", "text", "text", "text", "text", "timestamp with time zone", "text", "text[]"] },
  { name: "os.job_transition", bare: "job_transition", args: ["uuid", "text", "uuid", "text", "uuid"] },
  { name: "os.liveness_beat", bare: "liveness_beat", args: [] },
  { name: "os.memory_decide", bare: "memory_decide", args: ["uuid", "boolean", "text"] },
  { name: "os.memory_propose", bare: "memory_propose", args: ["uuid", "uuid", "text", "text", "integer", "boolean", "text", "text", "text", "integer"] },
  { name: "os.memory_recall", bare: "memory_recall", args: ["uuid", "text", "text", "text"] },
  { name: "os.needs_sweep", bare: "needs_sweep", args: [] },
  { name: "os.part_transition", bare: "part_transition", args: ["uuid", "text", "uuid", "uuid"] },
  { name: "os.ruling_write", bare: "ruling_write", args: ["text", "integer", "text", "text", "boolean", "text[]", "text[]", "text[]"] },
  { name: "os.rulings_read", bare: "rulings_read", args: ["uuid"] },
  { name: "os.run_claim", bare: "run_claim", args: ["text", "bigint"] },
  { name: "os.run_end", bare: "run_end", args: ["uuid", "text"] },
  { name: "os.run_renew", bare: "run_renew", args: ["uuid"] },
  { name: "os.screen_decide", bare: "screen_decide", args: ["uuid", "boolean", "text"] },
  { name: "os.screen_report", bare: "screen_report", args: ["uuid", "text", "bigint", "text", "text"] },
  { name: "os_clock.create_queue", bare: "create_queue", args: ["text", "jsonb"] },
  { name: "os_clock.delete_queue", bare: "delete_queue", args: ["text"] },
  { name: "os_clock.job_table_format", bare: "job_table_format", args: ["text", "text"] },
  { name: "os_clock.job_table_run", bare: "job_table_run", args: ["text", "text", "text"] },
  { name: "os_clock.job_table_run_async", bare: "job_table_run_async", args: ["text", "integer", "text", "text", "text"] },
];

/** A function as a statement names it with its arguments: `os.broadcast(text, text, jsonb)`. */
export const signatureOf = (routine: Routine): string => `${routine.name}(${routine.args.join(", ")})`;

const ALLOWED = "allowed";

/**
 * What each function answers its owner when called with a NULL of every argument's type: past EXECUTE, its own answer.
 * os.fn_actor takes none: said in the installer's session become os_owner, it answers the principal of the session's
 * login, postgres, which has none — NULL, no refusal. os.fn_is_ceo takes none either and asks os.fn_actor of the same
 * session: nobody, so false — no refusal (piece 16). Piece 19's writer and look refuse an empty argument by name; its
 * two guards, piece 20's third, piece 24's fourth and piece 25's fifth can be called only as triggers. With no actor, memory_decide refuses
 * before judging its arguments. fn_looks_secret returns false for a NULL input. A NULL book asks for every unmet need.
 * needs_sweep asks for the session's principal even with no waiting jobs.
 */
export const ITS_OWN_ANSWER: Readonly<Record<string, string>> = {
  "os.attempt_end": "22023 os.attempt_end: name an attempt and a valid outcome",
  "os.attempt_start": "22023 os.attempt_start: name a run and a model",
  "os.broadcast": "22023 os.broadcast: the topic NULL is not a topic of os",
  "os.call_end": "22023 os.call_end: name a call and a valid outcome",
  "os.call_start": "22023 os.call_start: name a run and a tool",
  "os.desk_headlines": "22023 os.desk_headlines: name a run, a section and a nonnegative starting point",
  "os.desk_open": "22023 os.desk_open: name a run and a positive entry number",
  "os.desk_read": "22023 os.desk_read: name a run and a budget of 20000 to 400000 characters",
  "os.desk_write": "22023 os.desk_write: name a run and give a part only for a spec or note",
  "os.engine_start": "42501 os.engine_start: the session has no principal",
  "os.engine_sweep": "22023 os.engine_sweep: name an engine life",
  "os.fn_actor": ALLOWED,
  "os.fn_answers": ALLOWED,
  "os.fn_book_signed": "0A000 trigger functions can only be called as triggers",
  "os.fn_client_card": "22023 os.fn_client_card: name a company and its client",
  "os.fn_desk_write": "22023 os.fn_desk_write: name a job, an actor and the right parts for this entry",
  "os.fn_event": "22023 os.fn_event: an event names its type",
  "os.fn_first_parts": ALLOWED,
  "os.fn_fixed": "0A000 trigger functions can only be called as triggers",
  "os.fn_is_ceo": ALLOWED,
  "os.fn_keep": "0A000 trigger functions can only be called as triggers",
  "os.fn_look": "22023 os.fn_look: NULL is not a topic of os",
  "os.fn_looks_secret": ALLOWED,
  "os.fn_memory_in_force": "22023 os.fn_memory_in_force: give a company and either both parts of a name or neither",
  "os.fn_memory_last": "22023 os.fn_memory_last: give a company and either both parts of a name or neither",
  "os.fn_moved": "0A000 trigger functions can only be called as triggers",
  "os.fn_needs_unmet": ALLOWED,
  "os.fn_order_screened": "22023 os.fn_screen: give a list of texts and say whose work it is",
  "os.fn_part_open": "22023 os.fn_part_open: give a job, actor and valid part instructions",
  "os.fn_ruling_signed": "0A000 trigger functions can only be called as triggers",
  "os.fn_rulings_in_force": ALLOWED,
  "os.fn_run_may_act": "22023 os.fn_run_may_act: name a run",
  "os.fn_run_over": "22023 os.fn_run_over: name a run and a valid outcome",
  "os.fn_screen": "22023 os.fn_screen: give a list of texts and say whose work it is",
  "os.fn_screen_form": ALLOWED,
  "os.fn_screen_keep": '23502 null value in column "what" of relation "screenings" violates not-null constraint',
  "os.job_open": "22023 os.job_open: give the arguments required for this way of opening a job",
  "os.job_transition": "22023 os.job_transition: name a job, a valid status and an actor",
  "os.liveness_beat": "P0002 liveness_beat: the login postgres has no row in os.liveness",
  "os.memory_decide": "42501 os.memory_decide: only the CEO may decide",
  "os.memory_propose": "22023 os.memory_propose: give a run, request, kind, key, version, withdrawal choice, origin and desk number",
  "os.memory_recall": "22023 os.memory_recall: give a run and either an exact name or a list request",
  "os.needs_sweep": "42501 os.needs_sweep: the session has no principal",
  "os.part_transition": "22023 os.part_transition: name a part, a valid status and an actor",
  "os.ruling_write": "42501 os.ruling_write: only the CEO may write a ruling",
  "os.rulings_read": "22023 os.rulings_read: name a run",
  "os.run_claim": "22023 os.run_claim: name a valid lane and an engine life",
  "os.run_end": "22023 os.run_end: name a run and a valid worker outcome",
  "os.run_renew": "22023 os.run_renew: name a run",
  "os.screen_decide": "42501 os.screen_decide: only the CEO may answer",
  "os.screen_report": "22023 os.screen_report: name a run and reading and give one line only for a doubt",
  "os_clock.create_queue": '23502 null value in column "name" of relation "queue" violates not-null constraint',
  "os_clock.delete_queue": "22004 null values cannot be formatted as an SQL identifier",
  "os_clock.job_table_format": ALLOWED,
  "os_clock.job_table_run": "22004 query string argument of EXECUTE is null",
  "os_clock.job_table_run_async": '23502 null value in column "name" of relation "bam" violates not-null constraint',
};

/**
 * Where the owner's DROP of a function is refused too: a policy names it. The broadcast's read rule on realtime.messages
 * asks os.fn_is_ceo() since the ninth file (piece 16; measured on the bench 2026-12-08: the owner's drop → 2BP01, the
 * policy os_broadcast_read depends on it); and all five guards, on which the triggers rest. Every
 * other function its owner drops.
 */
export const ITS_OWN_DROP: Readonly<Record<string, string>> = {
  "os.fn_book_signed": "2BP01 cannot drop function os.fn_book_signed() because other objects depend on it",
  "os.fn_fixed": "2BP01 cannot drop function os.fn_fixed() because other objects depend on it",
  "os.fn_is_ceo": "2BP01 cannot drop function os.fn_is_ceo() because other objects depend on it",
  "os.fn_keep": "2BP01 cannot drop function os.fn_keep() because other objects depend on it",
  "os.fn_moved": "2BP01 cannot drop function os.fn_moved() because other objects depend on it",
  "os.fn_ruling_signed": "2BP01 cannot drop function os.fn_ruling_signed() because other objects depend on it",
};

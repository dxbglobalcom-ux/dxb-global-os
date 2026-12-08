import type { Step } from "../../roles/fixtures/the-run.ts";
import { CASE_MS, aChange, asTheInstaller, fixtureEqual } from "../fixtures/changes.ts";

// Piece 9b's SPEC §3 and §5 item 2, on the fixture chain: a relation outside os that a chain role is tied to has every
// policy of it read, whoever the policy names, and one outside-rowsecurity line; a relation no chain role is tied to
// has neither. Each difference written down whole from 9b §3 and piece 6a's §4.3.
//
// The fixture's tied relations are three, and their row security was read at the source and then measured on the
// bench (pg_class, 2026-11-29): public.snap_probe — enabled, never forced (fixtures/chain/schema/9004-outside.sql);
// snap_elsewhere.owned, tied by its owner — never enabled (the same file); realtime.messages, kind p — on and not
// forced, the platform's own doing (piece 9's SPEC §3.1, pinned by broadcast/cases/door-who-else-writes.ts).

/** The outside-rowsecurity line of public.snap_probe, row security and force as said. */
const PROBES_ROW_SECURITY = (rowsecurity: "t" | "f", force: "t" | "f"): string => `outside-rowsecurity public.snap_probe rowsecurity ${rowsecurity} force ${force}`;

// The chain's own policy of who may hear, as db/schema/0009-his-sign-in.sql leaves it — 0005 made it, the ninth file
// added the door's question (piece 16); the changed one differs in one word.
const WHO_MAY_HEAR = "realtime.topic() like 'os:_%' and extension = 'broadcast' and os.fn_is_ceo()";
const MAY_HEAR_LINE = (extension: string): string =>
  `policy-using realtime.messages os_broadcast_read ((realtime.topic() ~~ 'os:_%'::text) AND (extension = '${extension}'::text) AND os.fn_is_ceo())`;

// What the table of case e is tied by — one column's grant, which the text read before this piece — and what the
// piece adds to it. pg_identify_object calls a column `table column` and spells it with its relation.
const ONE_COLUMNS_GRANT = ["grant column public.snap_column.note to os_reader SELECT option f by postgres stored", "outside granted os_reader table column public.snap_column.note"];
const OF_THE_TABLE_IT_TIES = [
  "outside-rowsecurity public.snap_column rowsecurity f force f",
  "policy public.snap_column snap_column_all cmd r permissive to PUBLIC",
  "policy-using public.snap_column snap_column_all true",
];

export function theTiedRelations(step: Step): void {
  aChange(step, "9b §5.2a a policy to PUBLIC made on public.snap_probe, a table os_reader is tied to (its grant, and the policy that names it): its policy line, spelled PUBLIC, and its policy-using line in — and no outside line, PUBLIC being no role; dropped: equal", {
    change: () => asTheInstaller("create policy snap_probe_all on public.snap_probe for select to public using (id > 0)"),
    undo: () => asTheInstaller("drop policy snap_probe_all on public.snap_probe"),
    actualOnly: ["policy public.snap_probe snap_probe_all cmd r permissive to PUBLIC", "policy-using public.snap_probe snap_probe_all (id > 0)"],
  });

  aChange(step, "9b §5.2b who may hear, changed: os_broadcast_read's predicate on realtime.messages changed — a policy that names no chain role — exactly one policy-using line out, one in; the file's own predicate again: equal", {
    change: () => asTheInstaller("alter policy os_broadcast_read on realtime.messages using (realtime.topic() like 'os:_%' and extension = 'presence' and os.fn_is_ceo())"),
    undo: () => asTheInstaller(`alter policy os_broadcast_read on realtime.messages using (${WHO_MAY_HEAR})`),
    expectedOnly: [MAY_HEAR_LINE("broadcast")],
    actualOnly: [MAY_HEAR_LINE("presence")],
  });

  aChange(step, "9b §5.2c a policy naming only a platform role (anon) made on realtime.messages, for all, with a USING and a WITH CHECK: its policy, policy-using and policy-check lines in, nothing else; dropped: equal", {
    change: () => asTheInstaller("create policy snap_anon_all on realtime.messages for all to anon using (false) with check (false)"),
    undo: () => asTheInstaller("drop policy snap_anon_all on realtime.messages"),
    actualOnly: [
      "policy realtime.messages snap_anon_all cmd * permissive to anon",
      "policy-using realtime.messages snap_anon_all false",
      "policy-check realtime.messages snap_anon_all false",
    ],
  });

  aChange(step, "9b §5.2d row security switched off on public.snap_probe, every policy of it void: its outside-rowsecurity line, rowsecurity t out, f in — and no policy line moves; enabled: equal", {
    change: () => asTheInstaller("alter table public.snap_probe disable row level security"),
    undo: () => asTheInstaller("alter table public.snap_probe enable row level security"),
    expectedOnly: [PROBES_ROW_SECURITY("t", "f")],
    actualOnly: [PROBES_ROW_SECURITY("f", "f")],
  });

  aChange(step, "9b §5.2d row security forced on public.snap_probe: its outside-rowsecurity line, force f out, t in; no force: equal", {
    change: () => asTheInstaller("alter table public.snap_probe force row level security"),
    undo: () => asTheInstaller("alter table public.snap_probe no force row level security"),
    expectedOnly: [PROBES_ROW_SECURITY("t", "f")],
    actualOnly: [PROBES_ROW_SECURITY("t", "t")],
  });

  // The two are apart in pg_class: force is kept while row security is off, and the line says each as it stands.
  aChange(step, "9b §3 row security off and forced on public.snap_probe, in one change: its outside-rowsecurity line, rowsecurity t force f out, rowsecurity f force t in; enabled and no force: equal", {
    change: () => asTheInstaller("alter table public.snap_probe disable row level security", "alter table public.snap_probe force row level security"),
    undo: () => asTheInstaller("alter table public.snap_probe enable row level security", "alter table public.snap_probe no force row level security"),
    expectedOnly: [PROBES_ROW_SECURITY("t", "f")],
    actualOnly: [PROBES_ROW_SECURITY("f", "t")],
  });

  // Row security is left off on the table: its policy is printed and void, which is what the outside-rowsecurity line is for.
  aChange(step, "9b §5.2e a table of public tied only by a grant on one column, holding a policy to PUBLIC: beside the column's grant and its outside line, the policy's two lines and the table's outside-rowsecurity line, f and f; dropped: equal", {
    change: () =>
      asTheInstaller(
        "create table public.snap_column (id integer, note text)",
        "grant select (note) on public.snap_column to os_reader",
        "create policy snap_column_all on public.snap_column for select to public using (true)",
      ),
    undo: () => asTheInstaller("drop table public.snap_column"),
    actualOnly: [...ONE_COLUMNS_GRANT, ...OF_THE_TABLE_IT_TIES],
  });

  // 9b §3's two ways of being tied, each alone. Here the first: a grant on the whole table, and no policy naming a chain role.
  aChange(step, "9b §3 a table of public tied only by a grant on the table to os_reader, row security on, holding a policy to PUBLIC: its grant line, its outside granted line, the policy's two lines and the table's outside-rowsecurity line, t and f, in; dropped: equal", {
    change: () =>
      asTheInstaller(
        "create table public.snap_granted (id integer)",
        "grant select on public.snap_granted to os_reader",
        "alter table public.snap_granted enable row level security",
        "create policy snap_granted_all on public.snap_granted for select to public using (true)",
      ),
    undo: () => asTheInstaller("drop table public.snap_granted"),
    actualOnly: [
      "grant relation public.snap_granted to os_reader SELECT option f by postgres stored",
      "outside granted os_reader table public.snap_granted",
      "outside-rowsecurity public.snap_granted rowsecurity t force f",
      "policy public.snap_granted snap_granted_all cmd r permissive to PUBLIC",
      "policy-using public.snap_granted snap_granted_all true",
    ],
  });

  // The second: a policy that names a chain role, and no grant on the table to any chain role.
  aChange(step, "9b §3 a table of public tied only by a policy that names os_reader, no chain role granted anything on it, row security on: the policy's two lines, its outside in-policy line and the table's outside-rowsecurity line, t and f, in; dropped: equal", {
    change: () =>
      asTheInstaller(
        "create table public.snap_named (id integer)",
        "alter table public.snap_named enable row level security",
        "create policy snap_named_reader on public.snap_named for select to os_reader using (id > 0)",
      ),
    undo: () => asTheInstaller("drop table public.snap_named"),
    actualOnly: [
      "outside in-policy os_reader policy snap_named_reader on public.snap_named",
      "outside-rowsecurity public.snap_named rowsecurity t force f",
      "policy public.snap_named snap_named_reader cmd r permissive to os_reader",
      "policy-using public.snap_named snap_named_reader (id > 0)",
    ],
  });

  // 9b §3's table: the row-security line is for a tied relation of kind r or p. A view has no row security of its own.
  aChange(step, "9b §3 a relation of another kind tied to a chain role — a view of public granted to os_reader: its grant line and its outside line in, and no outside-rowsecurity line; dropped: equal", {
    change: () => asTheInstaller("create view public.snap_seen as select 1 as one", "grant select on public.snap_seen to os_reader"),
    undo: () => asTheInstaller("drop view public.snap_seen"),
    actualOnly: ["grant relation public.snap_seen to os_reader SELECT option f by postgres stored", "outside granted os_reader view public.snap_seen"],
  });

  // 9b §3's last sentence with it: a grant to PUBLIC and a platform role's grant tie nothing. Row security is on here,
  // so the policy that goes unread is one in force — the limit as §4 says it, piece 6c's inventory being what sees it.
  step("9b §5.2f the limit, pinned: a table of public no chain role is tied to — granted to PUBLIC and to a platform role, row security on, a policy to PUBLIC — changes nothing: the check is equal; dropped: equal", CASE_MS, async () => {
    await asTheInstaller(
      "create table public.snap_untied (id integer)",
      "grant select on public.snap_untied to public",
      "grant insert on public.snap_untied to anon",
      "alter table public.snap_untied enable row level security",
      "create policy snap_untied_all on public.snap_untied for select to public using (true)",
    );
    try {
      await fixtureEqual();
    } finally {
      await asTheInstaller("drop table public.snap_untied");
    }
    await fixtureEqual();
  });
}

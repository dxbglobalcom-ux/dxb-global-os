// Piece 18's SPEC §5 T3 (§2 decision 10; foundation/contracts/the-chain.md §9's first row, its second half): the chain's
// first change to a table that holds rows — what its test files share, every value written here by hand from the
// contract, the committed texts and evidence/TRIAL-2.md, nothing read from the code:
// - the chain as it stood at file 11, a hand-listed root (the-chain.md §8.2): its eleven schema files, its four function
//   files and its three vocabulary files, EACH BY NAME, read from the repository's db/ — so that no later piece's file
//   reaches it;
// - the rows that stand on it before the change: 0008's five, the CEO's bound by the install step, and a second human's
//   written and committed by the case — with a sign-in of its own, since 0012 rewrites the human branch of the rule too;
//   and the rows' text then;
// - the copies of the whole root the two red twins deliver, each with ONE place of 0012 changed.
// Every root and every copy is a temporary directory of the system's (chain/fixtures/chain-on-disk.ts), made here and
// removed by the test file that made it (`removeTheChainRoots`). A rows' text taken where the CEO's row is bound carries
// his sign-in in clear: whatever a case compares or shows of one passes through `withoutHim` first, which says it
// `<bound>`; the text taken before the change lies in a file of mode 600 of such a directory, for `rows --kept`.
import { cpSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { expect } from "vitest";
import { UUID } from "../../bench/fixtures/the-ceo-step.ts";
import { chainRoot, emptyDirectory } from "../../chain/fixtures/chain-on-disk.ts";
import type { Said } from "../../chain/fixtures/command.ts";
import { THE_FIVE, THE_FIVE_BEFORE_0012 } from "../../principals/fixtures/the-principals.ts";
import { REAL_ROOT } from "../../roles/fixtures/the-run.ts";
import { asTheOwner, rowsOf } from "../../shape/fixtures/the-owners-acts.ts";
import { check, shown } from "../../snapshot/fixtures/the-check.ts";
import { keptSaid } from "../../upgrade/fixtures/the-rows.ts";
import { THE_ROOT } from "./the-root.ts";
import { THE_CEOS, THE_FIVE_KEYS, keysOf } from "./the-workers.ts";

/** The chain as it stood at file 11 — piece 17's last schema file is 0011 — by name. */
export const THE_ELEVEN_SCHEMA_FILES = [
  "0001-roles.sql",
  "0002-os.sql",
  "0003-definer-functions-closed.sql",
  "0004-liveness.sql",
  "0005-broadcast.sql",
  "0006-clock.sql",
  "0007-clock-engine.sql",
  "0008-principals.sql",
  "0009-his-sign-in.sql",
  "0010-who-is-dealt-with.sql",
  "0011-accounts.sql",
] as const;

/** Its four doors, by name — piece 18 brings none. */
export const THE_FOUR_FUNCTION_FILES = ["broadcast.sql", "fn_actor.sql", "fn_is_ceo.sql", "liveness_beat.sql"] as const;

/** Its three vocabularies, piece 17's, by name — piece 18 brings none; a later piece's would not reach the root. */
export const THE_THREE_VOCABULARY_FILES = ["channel_kinds.json", "platforms.json", "relationship_kinds.json"] as const;

/**
 * The bytes of the root's four function files and three vocabulary files as they stood at file 11, by their SHA-256 —
 * measured 2026-12-09 by sha256sum on db/'s files, which no piece after 11 has changed. The root reads them from db/ as
 * they are today: when one is no longer these bytes the root is no longer the chain as it stood at file 11, and the
 * piece that changes such a file gives this root the earlier bytes as a fixture. The eleven schema files need no such
 * literal: the ledger lines of the text at file 11 carry their hashes.
 */
export const THE_BYTES_AT_FILE_ELEVEN: Readonly<Record<string, string>> = {
  "functions/broadcast.sql": "d1239101196b16b9fa81fd5e7d9bb20f103721f126d5338e0546524065a6a2ec",
  "functions/fn_actor.sql": "e771849ccef095c8d728db56d6553f6f6bcd010d8adbcaf1b8faa5b644816ab1",
  "functions/fn_is_ceo.sql": "5c29c450d716222ca33cc1b40225b22c24f8cc6d9faf17aa6af75b3f7f4c7645",
  "functions/liveness_beat.sql": "e8e57949e3bad75158ab6c007471fbe96866901ee9587890512758f229bc7cbe",
  "reference/channel_kinds.json": "569a3d3c63478e697a2a88f3d527e6071577252996fdfc47532b9cd04a6a3081",
  "reference/platforms.json": "85a21a4a6b7161b171288d932069919632ac6efaea9109a1648384ea88b0ce22",
  "reference/relationship_kinds.json": "cebebde03c88f673fbaa94d83b888a65c0ccd7c34420f4f9f18ff618377f8120",
};

/** A root of its own: schema/, functions/ and reference/ holding the files named above, each read from the repository's db/. */
export function theChainAtFileEleven(): string {
  const root = chainRoot(Object.fromEntries(THE_ELEVEN_SCHEMA_FILES.map((name) => [name, readFileSync(join(REAL_ROOT, "schema", name))])));
  for (const [directory, names] of [
    ["functions", THE_FOUR_FUNCTION_FILES],
    ["reference", THE_THREE_VOCABULARY_FILES],
  ] as const) {
    mkdirSync(join(root, directory));
    for (const name of names) writeFileSync(join(root, directory, name), readFileSync(join(REAL_ROOT, directory, name)));
  }
  return root;
}

/** The chain at file 11, built from nothing (TRIAL-2). */
export const AT_FILE_ELEVEN = "CHAIN_GREEN applied=11 standing=11 functions=4 reference=3";
/** The whole chain delivered over it: its twelfth to twenty-second files, its sixty-two function files and its five vocabularies. */
export const DELIVERED = "CHAIN_GREEN applied=11 standing=22 functions=62 reference=5";
/** Every row the chain at file 11 holds once the second human is written — eleven — kept, and no sequence. */
export const KEPT = "ROWS_KEPT rows=11 sequences=0";

/** The chain's form at file 11: the real snapshot's committed text as this system's last commit before piece 18 holds it (`git show HEAD:foundation/tests/snapshot/expected/real.snapshot.txt`, 1018 lines). */
export const THE_TEXT_AT_FILE_ELEVEN = fileURLToPath(new URL("../expected/the-chain-at-file-11.snapshot.txt", import.meta.url));
export const EQUAL_AT_FILE_ELEVEN = "SNAPSHOT_EQUAL lines=1018";
/** Today's committed text, the twenty-two files' (foundation/tests/snapshot/expected/real.snapshot.txt). */
export const EQUAL_TODAY = "SNAPSHOT_EQUAL lines=7612";

/** The ten tables of SPEC §1, by name. */
export const THE_TEN = ["departments", "tools", "seat_roles", "seat_role_tools", "agents", "job_types", "books", "book_tools", "model_makers", "models"] as const;

const K = keysOf(33, 1);
/** The second human's key — T3's own, in the directory's scheme under an item no T1 case uses. */
export const THE_SECOND_HUMANS = K(1);
/** The second human's row, written as the table stands at file 11 — five columns, no agent: no login, a sign-in of the case's own (0009 keys nothing onto the sign-in service), not the CEO. */
export const THE_SECOND_HUMAN = { id: THE_SECOND_HUMANS, kind: "human", login: null, sign_in: K(2), is_ceo: false } as const;

/** The six rows that stood before the change, by key: the CEO's, the four logins', the second human's. */
export const THE_SIX_KEYS: readonly string[] = [...THE_FIVE_KEYS, THE_SECOND_HUMANS];

/** The sign-in the install bound, as a case shows it. */
export const BOUND = "<bound>";

/** The text with his bound sign-in said `<bound>` wherever it stands. A sign-in not kept as a uuid is refused: an empty one would cut the text at every character. */
export function withoutHim(text: string, bound: string): string {
  if (!UUID.test(bound)) throw new Error("the sign-in the install bound was not kept: the set-up keeps it before any text is compared");
  return text.split(bound).join(BOUND);
}

/**
 * Rows read back as a case may show them: the sign-in the install bound said `<bound>` wherever it stands — in every row,
 * in every column, whole or inside a text — and the CEO's own sign-in said `<another sign-in>` where it is not the bound
 * one, so that no row shown prints an account's key even when the bound value a case holds is not his row's. A bound
 * value not kept as a uuid is refused with nothing of any row said.
 */
export const rowsWithoutHim = (rows: readonly Record<string, unknown>[], bound: string): Record<string, unknown>[] =>
  rows.map((row) => {
    const masked = JSON.parse(withoutHim(JSON.stringify(row), bound)) as Record<string, unknown>;
    return row.id !== THE_CEOS || row.sign_in === null || row.sign_in === bound ? masked : { ...masked, sign_in: "<another sign-in>" };
  });

/** A sign-in's form — a uuid, with its hyphens or without, in either case. */
const A_SIGN_INS_FORM = /\b[0-9a-f]{8}-?[0-9a-f]{4}-?[0-9a-f]{4}-?[0-9a-f]{4}-?[0-9a-f]{12}\b/gi;

/** A text with every value of a sign-in's form said `<a uuid>`: how a step's output is shown when the sign-in it bound is not known — when the step's own answer is what failed. */
export const withNoSignIn = (text: string): string => text.replace(A_SIGN_INS_FORM, "<a uuid>");

/** The six as they stand at file 11, as the contract writes them: the five as 0008 seeded them, the CEO's sign-in the install's, and the second human's as written — none with an agent. */
export const THE_SIX_AT_FILE_ELEVEN: readonly Record<string, unknown>[] = [
  ...THE_FIVE_BEFORE_0012.map((row) => (row.id === THE_CEOS ? { ...row, sign_in: BOUND } : row)),
  THE_SECOND_HUMAN,
];

/** The same six after 0020: each with agent_id and contact_id null, and nothing else changed. */
export const THE_SIX_AFTER: readonly Record<string, unknown>[] = [
  ...THE_FIVE.map((row) => (row.id === THE_CEOS ? { ...row, sign_in: BOUND } : row)),
  { ...THE_SECOND_HUMAN, agent_id: null, contact_id: null },
];

/** The six, each read whole by its own key — one statement each, as the owner, in a transaction rolled back — in THE_SIX_KEYS's order. */
export const theSixRead = (): Promise<Record<string, unknown>[]> =>
  asTheOwner(async (owner) => {
    const read: Record<string, unknown>[] = [];
    for (const id of THE_SIX_KEYS) read.push(...(await rowsOf(owner, "os.principals", "t.id = $1::pg_catalog.uuid", [id])));
    return read;
  });

/** The six principals' lines of the rows' text at file 11 (the rows' form, piece 6b: each key as to_jsonb orders it, the shorter first), his sign-in said `<bound>`. */
export const THE_SIX_LINES_AT_FILE_ELEVEN: readonly string[] = [
  `row os.principals {"id": "00000000-0000-4000-8000-000000000001", "kind": "human", "login": null, "is_ceo": true, "sign_in": "<bound>"}`,
  `row os.principals {"id": "00000000-0000-4000-8000-000000000011", "kind": "service", "login": "os_engine", "is_ceo": false, "sign_in": null}`,
  `row os.principals {"id": "00000000-0000-4000-8000-000000000012", "kind": "service", "login": "os_executor", "is_ceo": false, "sign_in": null}`,
  `row os.principals {"id": "00000000-0000-4000-8000-000000000013", "kind": "service", "login": "os_intake", "is_ceo": false, "sign_in": null}`,
  `row os.principals {"id": "00000000-0000-4000-8000-000000000014", "kind": "service", "login": "os_reader", "is_ceo": false, "sign_in": null}`,
  `row os.principals {"id": "00330001-0018-4000-8000-000000000001", "kind": "human", "login": null, "is_ceo": false, "sign_in": "00330001-0018-4000-8000-000000000002"}`,
];

/** The same six lines after 0020: each with "agent_id": null and "contact_id": null as its last keys (SPEC §3) — and nothing else changed. */
export const THE_SIX_LINES_AFTER: readonly string[] = [
  `row os.principals {"id": "00000000-0000-4000-8000-000000000001", "kind": "human", "login": null, "is_ceo": true, "sign_in": "<bound>", "agent_id": null, "contact_id": null}`,
  `row os.principals {"id": "00000000-0000-4000-8000-000000000011", "kind": "service", "login": "os_engine", "is_ceo": false, "sign_in": null, "agent_id": null, "contact_id": null}`,
  `row os.principals {"id": "00000000-0000-4000-8000-000000000012", "kind": "service", "login": "os_executor", "is_ceo": false, "sign_in": null, "agent_id": null, "contact_id": null}`,
  `row os.principals {"id": "00000000-0000-4000-8000-000000000013", "kind": "service", "login": "os_intake", "is_ceo": false, "sign_in": null, "agent_id": null, "contact_id": null}`,
  `row os.principals {"id": "00000000-0000-4000-8000-000000000014", "kind": "service", "login": "os_reader", "is_ceo": false, "sign_in": null, "agent_id": null, "contact_id": null}`,
  `row os.principals {"id": "00330001-0018-4000-8000-000000000001", "kind": "human", "login": null, "is_ceo": false, "sign_in": "00330001-0018-4000-8000-000000000002", "agent_id": null, "contact_id": null}`,
];

/** The rows' text at file 11, the second human written, his sign-in said `<bound>`: the holding's row of 0010, the three resident processes' rows of 0004, the six principals, the clock's version row of 0006 — eleven rows, sorted by their bytes. */
export const THE_ROWS_AT_FILE_ELEVEN = [
  "rows-format 1",
  `row os.companies {"id": "00000000-0000-4000-8000-000000000101", "kind": "holding", "name": "DxB Global", "slug": "dxb-global", "currency": null, "jurisdiction": null}`,
  `row os.liveness {"id": "engine", "kind": "process", "login": "os_engine", "failure": null, "observed": null, "readiness": null, "observed_at": null}`,
  `row os.liveness {"id": "executor", "kind": "process", "login": "os_executor", "failure": null, "observed": null, "readiness": null, "observed_at": null}`,
  `row os.liveness {"id": "intake", "kind": "process", "login": "os_intake", "failure": null, "observed": null, "readiness": null, "observed_at": null}`,
  ...THE_SIX_LINES_AT_FILE_ELEVEN,
  `row os_clock.version {"bam_on": null, "cron_on": null, "flow_on": null, "version": 36}`,
  "",
].join("\n");

/** What a case's road keeps for the cases after it: the instance's identifier, the sign-in the install bound (compared with, never shown), the rows' text taken at file 11 and its file, and the six rows read then. */
export type TheRoad = { sysid: string; bound: string; before: string; beforeFile: string; sixBefore: Record<string, unknown>[] };
export const aRoad = (): TheRoad => ({ sysid: "", bound: "", before: "", beforeFile: "", sixBefore: [] });

/** The rows' text taken now kept as the road's before: in memory, and in a file of mode 600 of a temporary directory. */
export function keptAsBefore(road: TheRoad, text: string): void {
  road.before = text;
  road.beforeFile = join(emptyDirectory(), "before.rows.txt");
  writeFileSync(road.beforeFile, text, { mode: 0o600 });
}

/** A chain run said exactly these lines on stdout, with this exit — what it said on stderr beside a failing expectation. */
export function theChainSaid(said: Said, lines: readonly string[], code: number): void {
  expect(said.lines, said.stderr.slice(-1_500)).toEqual([...lines]);
  expect(said.code).toBe(code);
}

/** `rows --kept <the text taken at file 11>` says KEPT and nothing else, exit 0 — a lost row would show his sign-in, so every line is shown without it. */
export async function theRowsKept(road: TheRoad): Promise<void> {
  const said = await keptSaid(road.beforeFile);
  expect(
    said.lines.map((line) => withoutHim(line, road.bound)),
    withoutHim(said.stderr.slice(-1_500), road.bound),
  ).toEqual([KEPT]);
  expect(said.code).toBe(0);
}

/** `snapshot --check <file>` says exactly this verdict and nothing else, exit 0. */
export async function theSnapshotSays(file: string, verdict: string): Promise<void> {
  const said = await check(file);
  expect(said.lines, shown(said)).toEqual([verdict]);
  expect(said.code).toBe(0);
}

/** Twin one's one place: 0012's service branch as the file writes it (its line 86), and as the twin writes it — asking an agent of a service's row, which every service row that stands breaks. */
export const THE_SERVICE_BRANCH = "    when 'service' then login is not null and sign_in is null and agent_id is null";
export const THE_SERVICE_BRANCH_ASKING_AN_AGENT = "    when 'service' then login is not null and sign_in is null and agent_id is not null";

/** Twin two's one place: the end of 0012's rewritten check (its line 90), and the same check added `not valid` — judging no row that stands. */
export const THE_CHECKS_END = "  end);";
export const THE_CHECKS_END_NOT_VALID = "  end) not valid;";

/** The server's refusal of twin one's 0012, as the chain says it (TRIAL-2): the file, and the rule a standing row breaks. */
export const FAILED_AT_0012 = 'FAILED 0012-who-works.sql check constraint "principals_stands_for_check" of relation "principals" is violated by some row';

/** A copy of the whole root — every file of THE_ROOT, as its directories hold them — in a temporary directory, its 0012-who-works.sql with each line `from` written `to`. */
export function aCopyOfTheWholeRoot(from: string, to: string): string {
  const copy = emptyDirectory();
  cpSync(THE_ROOT, copy, { recursive: true });
  const place = join(copy, "schema", "0012-who-works.sql");
  const lines = readFileSync(place, "utf8").split("\n");
  writeFileSync(place, lines.map((line) => (line === from ? to : line)).join("\n"));
  return copy;
}

/** The instrument of a twin: where a copy's 0012 differs from the true file's, line by line — `<line number> <the true line> → <the copy's>`. */
export function whereTheCopyDiffers(copy: string): string[] {
  const truly = readFileSync(join(THE_ROOT, "schema", "0012-who-works.sql"), "utf8").split("\n");
  const copied = readFileSync(join(copy, "schema", "0012-who-works.sql"), "utf8").split("\n");
  const differing: string[] = [];
  for (let at = 0; at < Math.max(truly.length, copied.length); at += 1) {
    if (truly[at] !== copied[at]) differing.push(`${at + 1} ${String(truly[at])} → ${String(copied[at])}`);
  }
  return differing;
}

/** principals_stands_for_check as 0008 wrote it, as the snapshot writes pg_get_constraintdef — each line end `\n` (the text at file 11, its line 314). */
export const THE_RULE_AS_0008_WROTE_IT =
  "CHECK (\\nCASE kind\\n    WHEN 'service'::text THEN ((login IS NOT NULL) AND (sign_in IS NULL))\\n    WHEN 'human'::text THEN (login IS NULL)\\n    ELSE false\\nEND)";
/** The same rule as 0012 rewrites it, until 0020. */
export const THE_RULE_AS_0012_REWRITES_IT =
  "CHECK (\\nCASE kind\\n    WHEN 'service'::text THEN ((login IS NOT NULL) AND (sign_in IS NULL) AND (agent_id IS NULL))\\n    WHEN 'human'::text THEN ((login IS NULL) AND (agent_id IS NULL))\\n    WHEN 'agent'::text THEN ((agent_id IS NOT NULL) AND (login IS NULL) AND (sign_in IS NULL))\\n    ELSE false\\nEND)";

/** The snapshot's line of the rule: validated or not, and its definition. */
export const theRulesLine = (validated: "t" | "f", definition: string): string =>
  `constraint os.principals principals_stands_for_check type c deferrable f deferred f validated ${validated} def ${definition}`;

/** The snapshot's line of ledger row 12 with a file's hash. */
export const ledgerTwelve = (hash: string): string => `ledger 12 0012-who-works.sql schema ${hash} runner 1`;

/** The true 0012's SHA-256 (SPEC §3, TRIAL-2). */
export const THE_TRUE_FILES_HASH = "56576b777dcbe5e9a89a2d9f497c7417bff26f8c198e90b473c90a666ff064a9";
/** Twin two's copy's SHA-256 — measured 2026-12-09 by sha256sum on the copy made by hand, byte-equal to TRIAL-2's root13-t2 copy. */
export const TWIN_TWOS_HASH = "798213a9822813bbff93a58e4523a8d4ade5a84dd13c493dd2f0db200e855f4d";

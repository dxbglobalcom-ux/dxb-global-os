// The texts the cases hand the command and its last look: the six measured texts of 2026-12-07 — copies, kept beside
// this file (SPEC §8.7 A.11: never the live texts, never the evidence folder, so that a chain that grows does not move
// a case) — and texts written here: a fresh inventory of each made instance, the rows text before and after the rows
// are given. Every text is of the snapshot's form (piece 6a §4.2): its first line, then its lines sorted by their
// bytes, each ended by a newline. Nothing here needs an escape: no line written here holds a backslash or a newline.
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import type { Texts } from "./the-package.ts";

/** Ascending by UTF-8 bytes, as the form sorts. */
export const byBytes = (one: string, other: string): number => Buffer.compare(Buffer.from(one, "utf8"), Buffer.from(other, "utf8"));

/** A text of the form: `first`, then `lines` sorted by their bytes, each ended by a newline. */
export const textOf = (first: string, lines: readonly string[]): string => [first, ...[...lines].sort(byBytes)].map((line) => `${line}\n`).join("");

/** The lines of a text after its first, without the empty part its final newline leaves. */
export function linesAfterTheFirst(text: string): string[] {
  const lines = text.split("\n");
  if (lines.at(-1) === "") lines.pop();
  return lines.slice(1);
}

const firstLineOf = (text: string): string => text.slice(0, text.indexOf("\n"));

/** `text` with `line` added among its lines, in its place. */
export const withLine = (text: string, line: string): string => textOf(firstLineOf(text), [...linesAfterTheFirst(text), line]);

/** `text` without `line` — which must stand in it once: a planted edit that changes nothing is an error of the case. */
export function withoutLine(text: string, line: string): string {
  const lines = linesAfterTheFirst(text);
  const at = lines.indexOf(line);
  if (at < 0 || lines.lastIndexOf(line) !== at) throw new Error(`the line to take away does not stand once in the text: ${line}`);
  return textOf(firstLineOf(text), [...lines.slice(0, at), ...lines.slice(at + 1)]);
}

/** `text` with `line` replaced by `by`. */
export const withLineReplaced = (text: string, line: string, by: string): string => withLine(withoutLine(text, line), by);

// ——— The measured texts ———

const MEASURED = new URL("./measured/", import.meta.url);

/** One of the six copies, by its name in piece-13/evidence/13d-measure/. */
export const measured = (name: `${"clean" | "audited"}.${keyof Texts}`): string => readFileSync(new URL(`${name}.txt`, MEASURED), "utf8");

/** The three committed texts as the clean real chain answered them (steps 05–07 equal to them), and the three looks once the auditor stood. */
export const CLEAN = (): Texts => ({ snapshot: measured("clean.snapshot"), outside: measured("clean.outside"), separation: measured("clean.separation") });
export const AUDITED = (): Texts => ({ snapshot: measured("audited.snapshot"), outside: measured("audited.outside"), separation: measured("audited.separation") });

/** The copies' SHA-256, as `sha256sum` printed them over the evidence the day they were copied (2026-12-07). */
export const MEASURED_DIGESTS: Readonly<Record<string, string>> = {
  "clean.snapshot": "8faacbef30c6a4072117e8387c40e554abf0da8958ef7eb4ae3660ca7b864c49",
  "clean.outside": "b2190ad6d16f49afccd9eecc8e946172adee05173b66b1ba3a4659a1e3abf22e",
  "clean.separation": "91c080b7bd2415025ac4148ca15004bb7355e7abfbd1dc773ba41f41dd974120",
  "audited.snapshot": "40a5b9465a314617caa1313cacc55aea3f717104ff2fb8888b0a59a7eb4b8ce5",
  "audited.outside": "d0c875c300d74af67d84c00999abece23b3f2d1a6e3063bbee2f4e3a4a2f0029",
  "audited.separation": "71993204b6f41448b6fb59b2229129a3065c46c0fcbb1bb4d0f3752dbaac94a7",
};

export const digestOf = (text: string | Buffer): string => createHash("sha256").update(text).digest("hex");

// ——— A fresh inventory (piece 6c §4.2), written here ———

export const INVENTORY_FIRST_LINE = "inventory-format 1";

/** A digest that is one instance's own: the inventories of two instances differ by it. */
const digestFor = (seed: string): string => digestOf(seed);

/** How many lines of each kind are marked `in` — the first so many of that kind; none when not said. */
export type Marked = { row?: number; owner?: number; acl?: number };

/**
 * When the inventory is taken: on a fresh instance, or once the chain is up (§9.1 item 8: step 09's, before the
 * auditor) — then it holds, beside the fresh one's lines, a row of each of the chain's three schemas, marked `in`, as
 * an inventory taken after the chain is up holds lines marked `in` (945 measured, `13-fix-measure.out`).
 */
export type Taken = "fresh" | "chain-up";

/** The rows an inventory taken once the chain is up adds: the chain's three schemas, marked `in`. */
const THE_CHAINS_SCHEMAS = ["schema os", "schema os_chain", "schema os_clock"] as const;

/**
 * The inventory of the `instance`-th instance a made bench makes: whole (every `read` line counts its catalogue's `row`
 * lines), of every kind §4.2 names — `read`, `left-out`, `row`, `held`, `owner`, `acl` — six rows, two owners, two acls,
 * and as many of each marked `in` as `marked` says, the rest `out`. A fresh instance's own holds none marked `in`;
 * taken once the chain is up, three rows more, marked `in`.
 */
export function anInventory(instance: number, marked: Marked = {}, taken: Taken = "fresh"): string {
  const rows: [string, string][] = [
    ["pg_database", "database postgres"],
    ["pg_namespace", "schema extensions"],
    ["pg_namespace", "schema public"],
    ["pg_namespace", "schema realtime"],
    ["pg_class", "table realtime.messages"],
    ["pg_class", "table auth.users"],
  ];
  const owners = ["owner {} pg_namespace schema public is pg_database_owner", "owner {} pg_class table realtime.messages is supabase_realtime_admin"];
  const acls = ["acl {} pg_namespace schema public has postgres=UC/pg_database_owner", "acl {} pg_class table realtime.messages has postgres=arwdDxtm/supabase_realtime_admin"];
  const mark = (at: number, inMarked: number | undefined): string => (at < (inMarked ?? 0) ? "in" : "out");
  const theChains = taken === "chain-up" ? THE_CHAINS_SCHEMAS.map((key) => `row in pg_namespace ${digestFor(`${key} of instance ${instance}`)} ${key}`) : [];
  const lines = [
    "read pg_class 2",
    "read pg_database 1",
    `read pg_namespace ${3 + theChains.length}`,
    "left-out pg_statistic",
    `held out position ${digestFor(`position of instance ${instance}`)} pg_wal`,
    ...rows.map(([catalogue, key], at) => `row ${mark(at, marked.row)} ${catalogue} ${digestFor(`${key} of instance ${instance}`)} ${key}`),
    ...theChains,
    ...owners.map((line, at) => line.replace("{}", mark(at, marked.owner))),
    ...acls.map((line, at) => line.replace("{}", mark(at, marked.acl))),
  ];
  return textOf(INVENTORY_FIRST_LINE, lines);
}

// ——— The outside text since step 09's inventory (§9.1 item 8), as measured (13-fix-measure.out) ———

/** `outside --before <an inventory taken after the chain is up>` right after `auditor`: the form's first line and §8.5 item 4's two lines. */
export const OUTSIDE_SINCE_THE_AUDITOR =
  "outside-format 1\n" +
  "added row pg_auth_members role membership membership of role postgres in role dxb_bench_auditor\n" +
  "added row pg_authid role dxb_bench_auditor\n";

/** The same, with nothing done since the inventory: the form's first line alone (13-fix-measure.out, "pre→pre"). */
export const NOTHING_OUTSIDE_SINCE = "outside-format 1\n";

// ——— The rows text (piece 6b §4) ———

const LIVENESS = (id: string, login: string, observed: string, failure: string, at: string): string =>
  `row os.liveness {"id": "${id}", "kind": "process", "login": "${login}", "failure": ${failure}, "observed": ${observed}, "readiness": null, "observed_at": ${at}}`;
const VERSION = 'row os_clock.version {"bam_on": null, "cron_on": null, "flow_on": null, "version": 36}';

/** The rows of the clean real chain (measured 2026-12-07): three rows of os.liveness, none observed, and the clock's version row. */
export const CLEAN_ROWS = textOf("rows-format 1", [
  LIVENESS("engine", "os_engine", "null", "null", "null"),
  LIVENESS("executor", "os_executor", "null", "null", "null"),
  LIVENESS("intake", "os_intake", "null", "null", "null"),
  VERSION,
]);

/** The same rows once rows.sql was given (13d-real-upgrade-by-hand.out): the engine's observed answering, the executor's failed. */
export const GIVEN_ROWS = textOf("rows-format 1", [
  LIVENESS("engine", "os_engine", '"answers"', "null", '"2026-11-29T01:00:00+00:00"'),
  LIVENESS("executor", "os_executor", '"failed"', '"the socket closed"', '"2026-11-29T01:05:00+00:00"'),
  LIVENESS("intake", "os_intake", "null", "null", "null"),
  VERSION,
]);

/**
 * The clean rows held the same, spelled otherwise: every row's keys in the reverse order — a row's keys are a set, its
 * values the same texts (piece 6b's json.ts) — and the lines sorted again by their bytes, as the form wants. Its bytes
 * are not CLEAN_ROWS's; what it holds is (§9.1 item 13).
 */
export const CLEAN_ROWS_SPELLED_OTHERWISE = textOf("rows-format 1", [
  'row os.liveness {"observed_at": null, "readiness": null, "observed": null, "failure": null, "login": "os_engine", "kind": "process", "id": "engine"}',
  'row os.liveness {"observed_at": null, "readiness": null, "observed": null, "failure": null, "login": "os_executor", "kind": "process", "id": "executor"}',
  'row os.liveness {"observed_at": null, "readiness": null, "observed": null, "failure": null, "login": "os_intake", "kind": "process", "id": "intake"}',
  'row os_clock.version {"version": 36, "flow_on": null, "cron_on": null, "bam_on": null}',
]);

/** The last non-empty line of what a program printed, as §8.7 reads "its own last stdout line". */
export const lastLineOf = (printed: string): string => printed.split("\n").filter((line) => line.trim() !== "").at(-1) ?? "";

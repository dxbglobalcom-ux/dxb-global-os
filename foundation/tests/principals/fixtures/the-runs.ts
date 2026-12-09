// What piece 15's cases ask of the chain's command, and where the real upgrade starts (SPEC §5 T1.8, §2 item 7): a
// root holding the seven schema files the anchor holds (foundation/tests/upgrade/real/from.txt) and the two function
// files that are not this piece's — each read from the repository's db/ by the name written here, so the chain's own
// refusal of a changed applied file stands behind their bytes (SPEC §7) — and the rows the upgrade is owed with,
// given as the bench gives them: by the platform's superuser, with psql in the bench's database container.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { expect } from "vitest";
import { chainRoot } from "../../chain/fixtures/chain-on-disk.ts";
import type { Said } from "../../chain/fixtures/command.ts";
import { REAL_ROOT } from "../../roles/fixtures/the-run.ts";
import { asTheSuperuser } from "../../snapshot/fixtures/superuser.ts";

/** The chain's answer is this verdict exactly, exit 0 — with what it said beside a failing expectation. */
export function expectTheChainSaid(said: Said, verdict: string): void {
  expect(said.lines.at(-1), `${said.lines.join("\n")}\n${said.stderr.slice(-1_500)}`).toBe(verdict);
  expect(said.code).toBe(0);
}

/** The seven schema files the anchor holds (the-chain.md §3), by name. */
export const THE_ANCHORS_SCHEMA_FILES = [
  "0001-roles.sql",
  "0002-os.sql",
  "0003-definer-functions-closed.sql",
  "0004-liveness.sql",
  "0005-broadcast.sql",
  "0006-clock.sql",
  "0007-clock-engine.sql",
] as const;

/** The function files that are not this piece's: the broadcast's door (piece 9) and the beat's (piece 8). */
export const THE_OTHER_PIECES_FUNCTION_FILES = ["broadcast.sql", "liveness_beat.sql"] as const;

/** The rows the real upgrade is owed with (piece 6b §7, piece 8 §7): the file the bench command gives, and no copy of it. */
export const REAL_ROWS_SQL = fileURLToPath(new URL("../../upgrade/real/rows.sql", import.meta.url));

/**
 * A root of its own (chain/fixtures/chain-on-disk.ts): schema/ with the anchor's seven, functions/ with the two that are
 * not this piece's, and reference/ standing empty, as the anchor's db/reference/ held no vocabulary — the first came
 * with piece 17, after it — so the run says `reference=0`.
 */
export function theAnchorsRoot(): string {
  const root = chainRoot(Object.fromEntries(THE_ANCHORS_SCHEMA_FILES.map((name) => [name, readFileSync(join(REAL_ROOT, "schema", name))])));
  mkdirSync(join(root, "functions"));
  for (const name of THE_OTHER_PIECES_FUNCTION_FILES) writeFileSync(join(root, "functions", name), readFileSync(join(REAL_ROOT, "functions", name)));
  mkdirSync(join(root, "reference"));
  return root;
}

/**
 * rows.sql's text whole, run by the platform's superuser in the bench's database container — the container first seen
 * to be the bench's by its name and its label (snapshot/fixtures/superuser.ts). The bench command gives the same bytes
 * as the same role (bench-command/src/rows-given.ts); a statement the server refuses fails the giving.
 */
export const giveTheRealRows = (): Promise<void> => asTheSuperuser(readFileSync(REAL_ROWS_SQL, "utf8"));

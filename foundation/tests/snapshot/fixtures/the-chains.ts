// Where the snapshot's tests find what they judge with, and the fixture chain as a run is given it (SPEC §6).
//
// The fixture chain is the real chain's eight schema files byte for byte, then the fixture's own. The eight are READ
// FROM db/schema AT RUN TIME, not copied here: one copy of them stands in the repository, and an edit to any
// reaches the fixture's run as it reaches the real one — its expected text carries their ledger hashes, so both
// texts go red together. Every root a run is given is assembled in a temporary directory outside the repository
// (chain/fixtures/chain-on-disk.ts), so no test writes under foundation/tests.
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { chainRoot } from "../../chain/fixtures/chain-on-disk.ts";
import { REAL_ROOT } from "../../roles/fixtures/the-run.ts";

/** The committed expected texts, written by hand (SPEC §6), found from this file's place. */
export const EXPECTED_REAL = fileURLToPath(new URL("../expected/real.snapshot.txt", import.meta.url));
export const EXPECTED_FIXTURE = fileURLToPath(new URL("../expected/fixture.snapshot.txt", import.meta.url));

/** The fixture's own files: schema/9003…, schema/9004…, functions/, reference/. */
export const FIXTURE_FILES = fileURLToPath(new URL("./chain/", import.meta.url));

/** The real chain's eight schema files that open the fixture chain, by name. */
export const REAL_SCHEMA_FILES = ["0001-roles.sql", "0002-os.sql", "0003-definer-functions-closed.sql", "0004-liveness.sql", "0005-broadcast.sql", "0006-clock.sql", "0007-clock-engine.sql", "0008-principals.sql"] as const;

/**
 * The real chain's first function, which its functions/ holds and the fixture's does not (piece 8's SPEC §5 T2.3): on
 * an instance the real chain built, the fixture chain's functions pass would name it an orphan (piece 4 §6) — so a
 * case that runs the fixture chain on top of the real one drops it first, and the second and the third below with it.
 */
export const THE_REAL_CHAINS_DOOR = "os.liveness_beat()";

/**
 * The real chain's second function, the door of doors to the platform's broadcast (piece 9), which its functions/
 * holds and the fixture's does not either: as its regprocedure under an empty search_path spells it — a `function`
 * and a `grant function` line — and as pg_identify_object does, every argument's type qualified — a `comment
 * function` line, an inventory's identity.
 */
export const THE_BROADCAST_DOOR = "os.broadcast(text,text,jsonb)";
export const THE_BROADCAST_DOOR_IDENTIFIED = "os.broadcast(pg_catalog.text,pg_catalog.text,pg_catalog.jsonb)";

/**
 * The real chain's third function, the door that answers a session's principal (piece 15), which its functions/ holds
 * and the fixture's does not either. It takes no argument, so its regprocedure and pg_identify_object spell it alike.
 */
export const THE_ACTOR_DOOR = "os.fn_actor()";

/** The fixture's own schema files, in the chain's order; the last is the one SPEC §6 C.1 leaves out. */
export const FIXTURE_SCHEMA_FILES = ["9003-inside.sql", "9004-outside.sql"] as const;
export const LAST_SCHEMA_FILE = "9004-outside.sql";

/** The function file C.2 leaves out: its function's first form is made again by the last schema file. */
export const LEFT_OUT_FUNCTION = "parts_touch.sql";

/** The reference file C.3 leaves out. */
export const LEFT_OUT_REFERENCE = "kinds.json";

const bytesOf = (path: string): Buffer => readFileSync(path);

/** What a schema file of the fixture chain holds: the real chain's from db/schema, the fixture's own from here. */
export function schemaFileOfTheFixture(name: string): Buffer {
  const real = (REAL_SCHEMA_FILES as readonly string[]).includes(name);
  return bytesOf(join(real ? join(REAL_ROOT, "schema") : join(FIXTURE_FILES, "schema"), name));
}

/** The text of one of the fixture's function files — what a case runs again to put a function back. */
export const functionFileOfTheFixture = (name: string): string => readFileSync(join(FIXTURE_FILES, "functions", name), "utf8");

export type LeftOut = { schema?: readonly string[]; functions?: readonly string[]; reference?: readonly string[] };

/**
 * A root holding the fixture chain, but what `leftOut` names: schema/ with the real eight files and the fixture's,
 * functions/ and reference/ with the fixture's files. A directory whose every file is left out still stands, empty.
 */
export function fixtureRoot(leftOut: LeftOut = {}): string {
  const schema = [...REAL_SCHEMA_FILES, ...FIXTURE_SCHEMA_FILES].filter((name) => !leftOut.schema?.includes(name));
  const root = chainRoot(Object.fromEntries(schema.map((name) => [name, schemaFileOfTheFixture(name)])));
  for (const pass of ["functions", "reference"] as const) {
    mkdirSync(join(root, pass));
    for (const name of readdirSync(join(FIXTURE_FILES, pass))) {
      if (leftOut[pass]?.includes(name)) continue;
      writeFileSync(join(root, pass, name), bytesOf(join(FIXTURE_FILES, pass, name)));
    }
  }
  return root;
}

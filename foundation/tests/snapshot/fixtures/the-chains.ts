// Where the snapshot's tests find what they judge with, and the fixture chain as a run is given it (SPEC §6).
//
// The fixture chain is the real chain's nine schema files byte for byte, then the fixture's own. The nine are READ
// FROM db/schema AT RUN TIME, not copied here: one copy of them stands in the repository, and an edit to any
// reaches the fixture's run as it reaches the real one — its expected text carries their ledger hashes, so both
// texts go red together. Every root a run is given is assembled in a temporary directory outside the repository
// (chain/fixtures/chain-on-disk.ts), so no test writes under foundation/tests.
//
// Its functions/ is the fixture's own files and, since piece 16, two of the real chain's, read from db/functions at
// run time the same way (REAL_FUNCTION_FILES). The real chain's ninth file makes os.fn_is_ceo() in its first form and
// names it in the broadcast's read rule on realtime.messages (the-chain.md §3: "the function has its file in
// db/functions/ from the same commit"). Measured on a bench instance, 2026-12-08: the fixture chain from nothing with
// its own three function files alone → OFFENCE orphan fn_is_ceo(), CHAIN_RED manifest offences=1 applied=11; the
// owner's `drop function os.fn_is_ceo()` → 2BP01, the policy os_broadcast_read depends on it — so it can neither be
// left without its file nor dropped first as the other doors are; and fn_is_ceo.sql cannot be made where os.fn_actor()
// does not stand (42883 function os.fn_actor() does not exist) — so the door its body asks is carried with it. With
// both → CHAIN_GREEN applied=0 standing=11 functions=5 reference=1.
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

/** The real chain's nine schema files that open the fixture chain, by name. */
export const REAL_SCHEMA_FILES = ["0001-roles.sql", "0002-os.sql", "0003-definer-functions-closed.sql", "0004-liveness.sql", "0005-broadcast.sql", "0006-clock.sql", "0007-clock-engine.sql", "0008-principals.sql", "0009-his-sign-in.sql"] as const;

/**
 * The real chain's two function files the fixture chain carries beside its own, by name (the header above): the door
 * the ninth schema file makes and its read rule names, and the door that one's body asks.
 */
export const REAL_FUNCTION_FILES = ["fn_actor.sql", "fn_is_ceo.sql"] as const;

/**
 * The real chain's first function, which its functions/ holds and the fixture's does not (piece 8's SPEC §5 T2.3): on
 * an instance the real chain built, the fixture chain's functions pass would name it an orphan (piece 4 §6) — so a
 * case that runs the fixture chain on top of the real one drops it first, and the second below with it.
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
 * The real chain's third function, the door that answers a session's principal (piece 15). Since piece 16 the fixture
 * chain carries its file too (REAL_FUNCTION_FILES): it is no longer dropped before the fixture chain runs on top. It
 * takes no argument, so its regprocedure and pg_identify_object spell it alike.
 */
export const THE_ACTOR_DOOR = "os.fn_actor()";

/**
 * The real chain's fourth function, the door that says whether the calling session is the CEO's (piece 16), which
 * the ninth schema file makes in its first form and the broadcast's read rule names; carried by the fixture chain as
 * well. It takes no argument either.
 */
export const THE_CEO_DOOR = "os.fn_is_ceo()";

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

/** Where a function file of the fixture chain stands: the real chain's two in db/functions, the fixture's own here. */
const placeOfAFunctionFile = (name: string): string =>
  (REAL_FUNCTION_FILES as readonly string[]).includes(name) ? join(REAL_ROOT, "functions", name) : join(FIXTURE_FILES, "functions", name);

/** The text of one of the fixture chain's function files — what a case runs again to put a function back. */
export const functionFileOfTheFixture = (name: string): string => readFileSync(placeOfAFunctionFile(name), "utf8");

export type LeftOut = { schema?: readonly string[]; functions?: readonly string[]; reference?: readonly string[] };

/**
 * A root holding the fixture chain, but what `leftOut` names: schema/ with the real nine files and the fixture's,
 * functions/ with the fixture's files and the real chain's two (REAL_FUNCTION_FILES), reference/ with the fixture's
 * files. A directory whose every file is left out still stands, empty.
 */
export function fixtureRoot(leftOut: LeftOut = {}): string {
  const schema = [...REAL_SCHEMA_FILES, ...FIXTURE_SCHEMA_FILES].filter((name) => !leftOut.schema?.includes(name));
  const root = chainRoot(Object.fromEntries(schema.map((name) => [name, schemaFileOfTheFixture(name)])));
  for (const pass of ["functions", "reference"] as const) {
    mkdirSync(join(root, pass));
    const names = [...readdirSync(join(FIXTURE_FILES, pass)), ...(pass === "functions" ? REAL_FUNCTION_FILES : [])];
    for (const name of names) {
      if (leftOut[pass]?.includes(name)) continue;
      writeFileSync(join(root, pass, name), bytesOf(pass === "functions" ? placeOfAFunctionFile(name) : join(FIXTURE_FILES, pass, name)));
    }
  }
  return root;
}

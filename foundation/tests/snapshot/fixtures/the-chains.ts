// Where the snapshot's tests find what they judge with, and the fixture chain as a run is given it (SPEC §6).
//
// The fixture chain is the real chain's fifteen schema files byte for byte, then the fixture's own. The fifteen are
// READ FROM db/schema AT RUN TIME, not copied here: one copy of them stands in the repository, and an edit to any
// reaches the fixture's run as it reaches the real one — its expected text carries their ledger hashes, so both
// texts go red together. Every root a run is given is assembled in a temporary directory outside the repository
// (chain/fixtures/chain-on-disk.ts), so no test writes under foundation/tests.
//
// Its reference/ is the fixture's own file and the real chain's vocabularies — three since piece 17, four since piece
// 19 — read from
// db/reference at run time the same way (REAL_REFERENCE_FILES; piece 17's SPEC §3): the real schema files make their
// tables, and a fixture chain built from nothing would leave them empty where one built on top of the real chain finds
// them full — one committed fixture text could not equal both. Every real vocabulary row is therefore a line of the
// fixture texts too.
//
// Its functions/ is the fixture's own files and, since piece 16, the real chain's doors a schema file's own object
// rests on, read from db/functions at run time the same way (REAL_FUNCTION_FILES) — two since piece 16, four since
// piece 19, whose guards os.fn_fixed() and os.fn_keep() the fourteenth's and fifteenth's triggers rest on (the-chain.md
// §8 item 2). The real chain's ninth file makes os.fn_is_ceo() in its first form and names it in the broadcast's read
// rule on realtime.messages (the-chain.md §3: "the function has its file in db/functions/ from the same commit"). Measured on a bench instance, 2026-12-08: the fixture chain from nothing with
// its own three function files alone → OFFENCE orphan fn_is_ceo(), CHAIN_RED manifest offences=1 applied=11; the
// owner's `drop function os.fn_is_ceo()` → 2BP01, the policy os_broadcast_read depends on it — so it can neither be
// left without its file nor dropped first as the other doors are; and fn_is_ceo.sql cannot be made where os.fn_actor()
// does not stand (42883 function os.fn_actor() does not exist) — so the door its body asks is carried with it. With
// both → CHAIN_GREEN applied=0 standing=11 functions=5 reference=1 (the real chain's nine schema files then; since
// piece 17, eleven, and the real vocabularies beside the fixture's: standing=13 reference=4; since piece 18, thirteen:
// standing=15 reference=4; since piece 19, fifteen, the two guards and the fourth vocabulary: standing=17 functions=7
// reference=5).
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

/** The real chain's fifteen schema files that open the fixture chain, by name. */
export const REAL_SCHEMA_FILES = [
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
  "0012-who-works.sql",
  "0013-the-menu-and-the-register.sql",
  "0014-what-stands-fixed.sql",
  "0015-what-the-system-tells.sql",
] as const;

/**
 * The real chain's four vocabulary files the fixture chain carries beside its own, by name, as db/reference holds
 * them (the header above): the tables 0010, 0011 and 0015 make are filled from them on every road the fixture chain
 * runs — the fourth, event_types.json, empty.
 */
export const REAL_REFERENCE_FILES = ["channel_kinds.json", "event_types.json", "platforms.json", "relationship_kinds.json"] as const;

/**
 * The real chain's four function files the fixture chain carries beside its own, by name (the header above): the door
 * the ninth schema file makes and its read rule names, and the door that one's body asks; and the two guards the
 * fourteenth and fifteenth make and their triggers rest on — a drop of either is refused while a trigger stands.
 */
export const REAL_FUNCTION_FILES = ["fn_actor.sql", "fn_fixed.sql", "fn_is_ceo.sql", "fn_keep.sql"] as const;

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

/**
 * The real chain's writer of events and its guarded "look" (piece 19), which its functions/ holds and the fixture's
 * does not: no schema file's object rests on either, so a case that runs the fixture chain on top of the real one drops
 * both first (fixtures/changes.ts), as the first two above — as their regprocedures under an empty search_path spell
 * them, and as pg_identify_object does, every argument's type qualified.
 */
export const THE_WRITER_DOOR = "os.fn_event(text,uuid,uuid,uuid,jsonb,boolean)";
export const THE_WRITER_DOOR_IDENTIFIED = "os.fn_event(pg_catalog.text,pg_catalog.uuid,pg_catalog.uuid,pg_catalog.uuid,pg_catalog.jsonb,boolean)";
export const THE_LOOK_DOOR = "os.fn_look(text)";
export const THE_LOOK_DOOR_IDENTIFIED = "os.fn_look(pg_catalog.text)";

/**
 * The real chain's two guards (piece 19), which its fourteenth and fifteenth schema files make and their triggers rest
 * on: carried by the fixture chain (REAL_FUNCTION_FILES). Neither takes an argument, so every reading spells it alike.
 */
export const THE_GUARDS = ["os.fn_fixed()", "os.fn_keep()"] as const;

/** The fixture's own schema files, in the chain's order; the last is the one SPEC §6 C.1 leaves out. */
export const FIXTURE_SCHEMA_FILES = ["9003-inside.sql", "9004-outside.sql"] as const;
export const LAST_SCHEMA_FILE = "9004-outside.sql";

/** The function file C.2 leaves out: its function's first form is made again by the last schema file. */
export const LEFT_OUT_FUNCTION = "widgets_touch.sql";

/** The reference file C.3 leaves out. */
export const LEFT_OUT_REFERENCE = "kinds.json";

const bytesOf = (path: string): Buffer => readFileSync(path);

/** What a schema file of the fixture chain holds: the real chain's from db/schema, the fixture's own from here. */
export function schemaFileOfTheFixture(name: string): Buffer {
  const real = (REAL_SCHEMA_FILES as readonly string[]).includes(name);
  return bytesOf(join(real ? join(REAL_ROOT, "schema") : join(FIXTURE_FILES, "schema"), name));
}

/** Where a function file of the fixture chain stands: the real chain's four in db/functions, the fixture's own here. */
const placeOfAFunctionFile = (name: string): string =>
  (REAL_FUNCTION_FILES as readonly string[]).includes(name) ? join(REAL_ROOT, "functions", name) : join(FIXTURE_FILES, "functions", name);

/** Where a reference file of the fixture chain stands: the real chain's four in db/reference, the fixture's own here. */
const placeOfAReferenceFile = (name: string): string =>
  (REAL_REFERENCE_FILES as readonly string[]).includes(name) ? join(REAL_ROOT, "reference", name) : join(FIXTURE_FILES, "reference", name);

/** The text of one of the fixture chain's function files — what a case runs again to put a function back. */
export const functionFileOfTheFixture = (name: string): string => readFileSync(placeOfAFunctionFile(name), "utf8");

export type LeftOut = { schema?: readonly string[]; functions?: readonly string[]; reference?: readonly string[] };

/** The files of a pass a fixture root holds, before `leftOut`: the fixture's own and the real chain's it carries. */
const filesOfThePass = (pass: "functions" | "reference"): string[] => [
  ...readdirSync(join(FIXTURE_FILES, pass)),
  ...(pass === "functions" ? REAL_FUNCTION_FILES : REAL_REFERENCE_FILES),
];

/**
 * A root holding the fixture chain, but what `leftOut` names: schema/ with the real fifteen files and the fixture's,
 * functions/ with the fixture's files and the real chain's four (REAL_FUNCTION_FILES), reference/ with the fixture's
 * file and the real chain's four (REAL_REFERENCE_FILES). A directory whose every file is left out still stands, empty.
 */
export function fixtureRoot(leftOut: LeftOut = {}): string {
  const schema = [...REAL_SCHEMA_FILES, ...FIXTURE_SCHEMA_FILES].filter((name) => !leftOut.schema?.includes(name));
  const root = chainRoot(Object.fromEntries(schema.map((name) => [name, schemaFileOfTheFixture(name)])));
  for (const pass of ["functions", "reference"] as const) {
    mkdirSync(join(root, pass));
    for (const name of filesOfThePass(pass)) {
      if (leftOut[pass]?.includes(name)) continue;
      writeFileSync(join(root, pass, name), bytesOf(pass === "functions" ? placeOfAFunctionFile(name) : placeOfAReferenceFile(name)));
    }
  }
  return root;
}

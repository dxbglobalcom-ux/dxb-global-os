// The real chain as it stood before its third file, and with it (piece 7b's SPEC §5 T2.5): a root that holds the
// first schema files and nothing after them. They are READ FROM db/schema AT RUN TIME, by name, as the snapshot's
// fixture chain reads them — one copy stands in the repository, and the ledger rows such a root leaves are the rows
// the real chain finds its own when it is run next. The root is a temporary directory outside the repository
// (chain/fixtures/chain-on-disk.ts); the test file that asks for it removes it.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { chainRoot } from "../../chain/fixtures/chain-on-disk.ts";
import { REAL_ROOT } from "../../roles/fixtures/the-run.ts";

/** The real chain's first three files, by name: the third closes the definer routines outside the new side. */
const THE_FIRST_THREE = ["0001-roles.sql", "0002-os.sql", "0003-definer-functions-closed.sql"] as const;

/** The real chain's third file, byte for byte, as its text. */
export const theThirdFilesText = (): string => readFileSync(join(REAL_ROOT, "schema", THE_FIRST_THREE[2]), "utf8");

/** A root whose `schema/` holds the real chain's first `count` files, byte for byte. */
const rootOfTheFirst = (count: number): string =>
  chainRoot(Object.fromEntries(THE_FIRST_THREE.slice(0, count).map((name) => [name, readFileSync(join(REAL_ROOT, "schema", name))])));

export const rootOfTheFirstTwo = (): string => rootOfTheFirst(2);

export const rootOfTheFirstThree = (): string => rootOfTheFirst(3);

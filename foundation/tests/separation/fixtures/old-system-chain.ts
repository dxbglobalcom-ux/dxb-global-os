// The real chain as it stood before its third file (piece 7b's SPEC §5 T2.5): a root that holds the first two schema
// files and nothing after them. The two are READ FROM db/schema AT RUN TIME, by name, as the snapshot's fixture chain
// reads them — one copy stands in the repository, and the ledger rows this root leaves are the rows the real chain
// finds its own when it is run next. The root is a temporary directory outside the repository
// (chain/fixtures/chain-on-disk.ts); the test file that asks for it removes it.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { chainRoot } from "../../chain/fixtures/chain-on-disk.ts";
import { REAL_ROOT } from "../../roles/fixtures/the-run.ts";

/** The real chain's files before the one that closes the old definer functions, by name. */
const THE_FIRST_TWO = ["0001-roles.sql", "0002-os.sql"] as const;

/** A root whose `schema/` holds the real chain's first two files, byte for byte. */
export const rootOfTheFirstTwo = (): string => chainRoot(Object.fromEntries(THE_FIRST_TWO.map((name) => [name, readFileSync(join(REAL_ROOT, "schema", name))])));

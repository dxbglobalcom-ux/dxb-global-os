// node --import "<this file's URL>?repository=<dir>&runs=<dir>" foundation/bench-command/src/cli.ts --only proof — the
// real CLI judging a throwaway repository with history (SPEC §9.1 items 7, 15). The real world judges the directory
// cli.ts stands in, and a lock's clean copy of the candidate has no history: HEAD cannot be read there, and a run of
// the command's own repository is never a locked test (SPEC §8.7). Imported before the CLI, this registers a load hook
// in the CLI's own process that serves, for the package's world.ts alone, a module whose `theRealWorld` calls the
// package's own — world.ts as it stands, loaded under another URL — and answers what it answers with `repository` and
// `runs` replaced by the two directories this file's URL names. `programs`, the starter, the witness and `say` stay the
// real world's; cli.ts, index.ts, the command, the stop and every other file of the CLI load as they stand.
import { registerHooks } from "node:module";

const THE_WORLD = "/foundation/bench-command/src/world.ts";
/** The search under which world.ts is loaded as it stands: the same file, another module. */
const AS_IT_STANDS = "?as-it-stands";

const given = new URL(import.meta.url).searchParams;
const repository = given.get("repository");
const runs = given.get("runs");
if (repository === null || runs === null) throw new Error("usage: node --import <this file's URL>?repository=<dir>&runs=<dir> cli.ts …");

registerHooks({
  load(url, context, nextLoad) {
    const at = new URL(url);
    if (at.protocol !== "file:" || !at.pathname.endsWith(THE_WORLD) || at.search !== "") return nextLoad(url, context);
    at.search = AS_IT_STANDS;
    const source = [
      `import { theRealWorld as asItStands } from ${JSON.stringify(at.href)};`,
      `export function theRealWorld() { return { ...asItStands(), repository: ${JSON.stringify(repository)}, runs: ${JSON.stringify(runs)} }; }`,
      "",
    ].join("\n");
    return { format: "module", shortCircuit: true, source };
  },
});

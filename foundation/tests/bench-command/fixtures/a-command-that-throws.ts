// node --import <this file> foundation/bench-command/src/cli.ts … — the real CLI meeting a `theBenchCommand` that throws
// (SPEC §9.1 item 5: `cli.ts` turns a rejection of `theBenchCommand` into the last line `BENCH_RED step=command
// said=threw <the error's first line>` and exit 1). Imported before the CLI, it registers a load hook in the CLI's own
// process that serves, for the package's command.ts alone, a module whose `theBenchCommand` rejects with an error of
// two lines; every other file of the CLI — cli.ts, index.ts, the world, the starter, the stop — loads as it stands.
import { registerHooks } from "node:module";

const THE_COMMAND = "/foundation/bench-command/src/command.ts";
const A_COMMAND_THAT_THROWS = "export async function theBenchCommand() { throw new Error('a throw nobody expected\\nits second line'); }\n";

registerHooks({
  load(url, context, nextLoad) {
    if (new URL(url).pathname.endsWith(THE_COMMAND)) return { format: "module", shortCircuit: true, source: A_COMMAND_THAT_THROWS };
    return nextLoad(url, context);
  },
});

import { readAddress } from "@dxb-foundation/chain/types";
import { EngineRefused, runEngine } from "./index.ts";

function argumentsOf(args: string[]) {
  const flags = new Map<string, string>();
  if (args.length !== 8) throw new Error("arguments");
  for (let i = 0; i < args.length; i += 2) {
    if (!["--name", "--seats", "--program", "--address"].includes(args[i]) || flags.has(args[i])) {
      throw new Error("arguments");
    }
    flags.set(args[i], args[i + 1]);
  }
  const seats = flags.get("--seats")!;
  if (!/^(?:[1-9]|1[0-6])$/.test(seats)) throw new Error("seats");
  return {
    name: flags.get("--name")!, seats: Number(seats), program: flags.get("--program")!,
    connection: readAddress(flags.get("--address")!), window: () => null,
  };
}

try {
  process.exitCode = await runEngine(argumentsOf(process.argv.slice(2))).ended;
  // A stuck child can keep a handle open after the engine has ended.
  setTimeout(() => process.exit(), 250).unref();
} catch (error) {
  console.error(error instanceof EngineRefused ? "engine.ask " + error.message : "engine.arguments");
  process.exitCode = 2;
}

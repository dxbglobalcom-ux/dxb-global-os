// node foundation/additions/src/cli.ts --folder <dir> --subject <name> --range <from>..<to> [--repo <dir>]
//
// The report of additions as a command (piece 11's SPEC §5). Stdout carries the text and nothing else:
// exit 0 with the report, 1 with `ADDITIONS_REFUSED <reason>`, 2 with the usage line. Without --repo it
// reads the repository this file lies in, never the working directory. A failure that is no refusal is
// written to stderr with exit 70, so that it is never taken for one of the three.
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { Refused, officeOf, reportOf, textOf } from "./index.ts";

const USAGE = "usage: cli.ts --folder <dir> --subject <name> --range <from>..<to> [--repo <dir>]";
const OPTIONS: readonly string[] = ["--folder", "--subject", "--range", "--repo"];

/** Each option's value, every option given once with a value and the three required present — or undefined. */
function optionsOf(words: string[]): Map<string, string> | undefined {
  const given = new Map<string, string>();
  for (let at = 0; at < words.length; at += 2) {
    const [option = "", value] = [words[at], words[at + 1]];
    if (!OPTIONS.includes(option) || value === undefined || given.has(option)) return undefined;
    given.set(option, value);
  }
  return given.has("--folder") && given.has("--subject") && given.has("--range") ? given : undefined;
}

/** A failure that is no refusal: its reason to stderr, exit 70. */
function failed(thrown: unknown): void {
  process.stderr.write(`${thrown instanceof Error ? thrown.message : String(thrown)}\n`);
  process.exitCode = 70;
}

// A text that cannot be written — stdout's reader gone — is such a failure: left unanswered, Node ends
// with its own exit for an error nobody caught, 1, which is the refusal's.
process.stdout.on("error", failed);

const given = optionsOf(process.argv.slice(2));
if (given === undefined) {
  process.stdout.write(`${USAGE}\n`);
  process.exitCode = 2;
} else {
  try {
    const repository = given.get("--repo") ?? dirname(fileURLToPath(import.meta.url));
    const office = officeOf(given.get("--folder") ?? "", given.get("--subject") ?? "");
    process.stdout.write(textOf(reportOf(repository, office, given.get("--range") ?? "")));
  } catch (thrown) {
    if (thrown instanceof Refused) {
      process.stdout.write(`ADDITIONS_REFUSED ${thrown.message}\n`);
      process.exitCode = 1;
    } else failed(thrown);
  }
}

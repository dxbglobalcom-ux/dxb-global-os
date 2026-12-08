// Piece 14's SPEC §6.2 item 6: the foundation's packages, and what TypeScript checks of them — read from a tree whose
// root holds `tsconfig.json` beside the packages' directories. The judge is TypeScript's own reading of that config, the
// one `tsc -p` makes: an `include` written another way — one pattern for every package — is judged as it is read.
import { readdirSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";
import ts from "typescript";

/** A path from `root`, its parts joined by `/`. */
const fromRoot = (root: string, path: string): string => relative(root, path).split(sep).join("/");

/** Every directory `<package>/src` under `root`, as `<package>/src`, sorted. */
export function packageSources(root: string): string[] {
  return readdirSync(root, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && entry.name !== "node_modules")
    .map((entry) => `${entry.name}/src`)
    .filter((source) => statSync(join(root, source), { throwIfNoEntry: false })?.isDirectory() === true)
    .sort();
}

/** Every `.ts` file under `<root>/<source>`, outside a `node_modules`, as a path from `root`, sorted. */
export function typeScriptFilesOf(root: string, source: string): string[] {
  const found: string[] = [];
  const walk = (directory: string): void => {
    for (const entry of readdirSync(directory, { withFileTypes: true })) {
      if (entry.name === "node_modules") continue;
      const path = join(directory, entry.name);
      if (entry.isDirectory()) walk(path);
      else if (entry.isFile() && entry.name.endsWith(".ts")) found.push(fromRoot(root, path));
    }
  };
  walk(join(root, source));
  return found.sort();
}

/** The files TypeScript's own reading of `<root>/tsconfig.json` includes, as paths from `root`. */
function includedByTheConfig(root: string): Set<string> {
  const path = join(root, "tsconfig.json");
  const read = ts.readConfigFile(path, ts.sys.readFile);
  if (read.error !== undefined) throw new Error(`${path}: ${ts.flattenDiagnosticMessageText(read.error.messageText, "\n")}`);
  const parsed = ts.parseJsonConfigFileContent(read.config, ts.sys, root);
  return new Set(parsed.fileNames.map((file) => fromRoot(root, file)));
}

/**
 * Each package whose `src` TypeScript's reading of the config does not wholly include, said as
 * `<package>/src: <n> of <m> .ts files not included — <the first of them>`; empty when every one is checked.
 */
export function sourcesNotTypechecked(root: string): string[] {
  const included = includedByTheConfig(root);
  return packageSources(root).flatMap((source) => {
    const files = typeScriptFilesOf(root, source);
    const left = files.filter((file) => !included.has(file));
    return left.length === 0 ? [] : [`${source}: ${left.length} of ${files.length} .ts files not included — ${left[0] ?? ""}`];
  });
}

// SPEC 13b §6.3.3 (d): the unchecked form of a module's removal, found in the code itself — read by the TypeScript
// compiler's own parser, so that a respelling of a call (its quotes, its spaces, its lines, another bound) is the same
// call to it, and a comment or a text that only mentions the form is none. The offences, each said with its line:
//
// - in a file that makes an instance by the command — a call `command("fresh" | "up", …)`, or
//   `upSignalledOnceAContainerShows(…)` — an `afterAll` whose own function makes no call of the helper (a hook handed
//   over by name is no call of it); and, when that file is a module (`*.test.ts`), no `afterAll` at all;
// - in any file, a removal whose failure cannot be seen — `command("down", …)`, `destroyInstance(…)` or the helper:
//   followed by `.catch(…)`, or by `.then(…, …)` with a handler of its rejection, along its chain; under `void`; or in
//   the `try` of a `catch` that does nothing.
import { readdirSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

/** The one helper of §6.3.1 (fixtures/real-bench.ts). */
export const THE_HELPER = "removeTheInstanceAndProveItGone";

/** `foundation/tests/`, found from this file's place: the tree being run — under the lock's judge, its copy of it. */
export const testsRoot = fileURLToPath(new URL("../../", import.meta.url));

/** Every `.ts` file under `foundation/tests/` outside a `node_modules`, as a path from there, sorted. */
export function everyTestFile(): string[] {
  const found: string[] = [];
  const walk = (directory: string): void => {
    for (const entry of readdirSync(directory, { withFileTypes: true })) {
      if (entry.name === "node_modules") continue;
      const path = join(directory, entry.name);
      if (entry.isDirectory()) walk(path);
      else if (entry.isFile() && entry.name.endsWith(".ts")) found.push(relative(testsRoot, path).split(sep).join("/"));
    }
  };
  walk(testsRoot);
  return found.sort();
}

/** The name a call is made by: `f(…)` and `x.f(…)` are both calls of `f`. */
function calleeOf(call: ts.CallExpression): string | undefined {
  const callee = call.expression;
  if (ts.isIdentifier(callee)) return callee.text;
  if (ts.isPropertyAccessExpression(callee)) return callee.name.text;
  return undefined;
}

/** The first argument, when it is a text written out — in any of its quotes. */
function firstWordOf(call: ts.CallExpression): string | undefined {
  const [first] = call.arguments;
  return first !== undefined && ts.isStringLiteralLike(first) ? first.text : undefined;
}

const makes = (call: ts.CallExpression): boolean =>
  (calleeOf(call) === "command" && ["fresh", "up"].includes(firstWordOf(call) ?? "")) || calleeOf(call) === "upSignalledOnceAContainerShows";

/** How a reader names the removal a call is — undefined for a call that removes nothing. */
function removalOf(call: ts.CallExpression): string | undefined {
  const callee = calleeOf(call);
  if (callee === "command" && firstWordOf(call) === "down") return 'command("down")';
  if (callee === "destroyInstance" || callee === THE_HELPER) return callee;
  return undefined;
}

/** What stands for `node` to what holds it: through parentheses, `!` and `as`. */
function standingFor(node: ts.Node): ts.Node {
  let at = node;
  while (ts.isParenthesizedExpression(at.parent) || ts.isNonNullExpression(at.parent) || ts.isAsExpression(at.parent)) at = at.parent;
  return at;
}

/** The handler along a promise's chain that takes its rejection and does not throw it on — undefined when none does. */
function swallowedAlongItsChain(call: ts.CallExpression): string | undefined {
  let at: ts.Node = standingFor(call);
  for (;;) {
    const access = at.parent;
    if (!ts.isPropertyAccessExpression(access) || access.expression !== at) return undefined;
    const chained = access.parent;
    if (!ts.isCallExpression(chained) || chained.expression !== access) return undefined;
    const method = access.name.text;
    if (method === "catch") return ".catch(…)";
    if (method === "then" && chained.arguments.length >= 2) return ".then(…, …)";
    if (method !== "then" && method !== "finally") return undefined;
    at = standingFor(chained);
  }
}

function underVoid(call: ts.CallExpression): boolean {
  let at: ts.Node = standingFor(call);
  while (ts.isAwaitExpression(at.parent)) at = standingFor(at.parent);
  return ts.isVoidExpression(at.parent);
}

/** In the `try` of a `catch` whose block is empty, within the same function. */
function inATryWhoseCatchDoesNothing(call: ts.CallExpression): boolean {
  for (let at: ts.Node = call; !ts.isSourceFile(at.parent); at = at.parent) {
    if (ts.isFunctionLike(at)) return false;
    const up = at.parent;
    if (ts.isTryStatement(up) && up.tryBlock === at && up.catchClause !== undefined && up.catchClause.block.statements.length === 0) return true;
  }
  return false;
}

function callsTheHelper(node: ts.Node | undefined): boolean {
  if (node === undefined) return false;
  if (ts.isCallExpression(node) && calleeOf(node) === THE_HELPER) return true;
  return ts.forEachChild(node, (child) => (callsTheHelper(child) ? true : undefined)) ?? false;
}

function everyCallIn(source: ts.SourceFile): ts.CallExpression[] {
  const calls: ts.CallExpression[] = [];
  const visit = (node: ts.Node): void => {
    if (ts.isCallExpression(node)) calls.push(node);
    ts.forEachChild(node, visit);
  };
  visit(source);
  return calls;
}

const parsed = (fileName: string, text: string): ts.SourceFile => ts.createSourceFile(fileName, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);

/** True when the file makes an instance by the command: `command("fresh" | "up", …)` or `upSignalledOnceAContainerShows(…)`. */
export const makesAnInstance = (fileName: string, text: string): boolean => everyCallIn(parsed(fileName, text)).some(makes);

/** The offences of one file, each `<line> <what>`, in the order of their lines. */
export function uncheckedRemovalsIn(fileName: string, text: string): string[] {
  const source = parsed(fileName, text);
  const lineOf = (node: ts.Node): number => source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1;
  const calls = everyCallIn(source);
  const offences: [number, string][] = [];

  const making = calls.find(makes);
  if (making !== undefined) {
    const hooks = calls.filter((call) => ts.isIdentifier(call.expression) && call.expression.text === "afterAll");
    if (hooks.length === 0 && fileName.endsWith(".test.ts")) offences.push([lineOf(making), "a module that makes an instance holds no afterAll"]);
    for (const hook of hooks) if (!callsTheHelper(hook.arguments[0])) offences.push([lineOf(hook), `an afterAll that does not end by ${THE_HELPER}`]);
  }
  for (const call of calls) {
    const removal = removalOf(call);
    if (removal === undefined) continue;
    const how = swallowedAlongItsChain(call) ?? (underVoid(call) ? "void" : inATryWhoseCatchDoesNothing(call) ? "a catch that does nothing" : undefined);
    if (how !== undefined) offences.push([lineOf(call), `${removal} whose failure is not seen: ${how}`]);
  }
  return offences.sort(([one], [other]) => one - other).map(([line, what]) => `${line} ${what}`);
}

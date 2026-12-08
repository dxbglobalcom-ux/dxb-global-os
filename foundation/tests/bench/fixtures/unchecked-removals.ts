// SPEC 13b §6.3.3 (d) and piece 13's SPEC §9.3 item 2: the unchecked form of a module's removal, found in the code
// itself — read by the TypeScript compiler's own parser, so that a respelling of a call (its quotes, its spaces, its
// lines, another bound) is the same call to it, and a comment or a text that only mentions the form is none. The
// offences, each said with its line:
//
// - in a file that makes an instance — a call `command("fresh" | "up", …)`, `upSignalledOnceAContainerShows(…)`,
//   `makeInstance(…)` (in the module's own process, under its own host lock) or `theBenchCommand(…)` (the command that
//   makes one) — an `afterAll` whose own function calls neither the helper nor `destroyInstance` (the in-process
//   modules' checked removal, §6.3.2; a hook handed over by name is no call of either); and, when that file is a module
//   (`*.test.ts`), no `afterAll` at all;
// - in any file, a removal whose failure cannot be seen — `command("down", …)`, `destroyInstance(…)` or the helper:
//   followed by `.catch(…)`, or by `.then(…, …)` with a handler of its rejection, along its chain; under `void`; or in
//   the `try` of a `catch` that does nothing; and a call of the helper or of `destroyInstance` thrown away — a
//   statement of its own at the end of its chain, behind `&&`, `||`, `??` or `?:` — neither awaited nor returned.
//
// It reads spellings, and so cannot see: a wrapper of the test's own around a removal, a maker or a removal called by
// a computed name (`x[name](…)`, `command(word, …)` with a word that is not written out), a promise of a removal kept in
// a variable or handed to another call — `Promise.allSettled` among them — and whatever is done with it after, and a
// removal's answer ignored (`command("down", …)` resolves on a refusal). The proof that a failed cleanup turns a lock
// red is the real case beside this reader (the-removal-proved.test.ts), not the reader.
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

/** The calls that make an instance by any name but the command's: a signalled `up`, the make in the module's own process, the bench command. */
const MAKERS_BY_NAME = ["upSignalledOnceAContainerShows", "makeInstance", "theBenchCommand"];

const makes = (call: ts.CallExpression): boolean =>
  (calleeOf(call) === "command" && ["fresh", "up"].includes(firstWordOf(call) ?? "")) || MAKERS_BY_NAME.includes(calleeOf(call) ?? "");

/** The removals whose failure is thrown: the helper, and `destroyInstance`, by which a module that makes in its own process removes. */
const CHECKED_REMOVALS = [THE_HELPER, "destroyInstance"];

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

/**
 * True when the call's value is thrown away: followed along its chain (`.then`, `.finally`) and out of a condition
 * (`&&`, `||`, `??`, `?:`), it ends as a statement of its own — not awaited, not returned, not kept.
 */
function thrownAway(call: ts.CallExpression): boolean {
  let at: ts.Node = standingFor(call);
  for (;;) {
    const up = at.parent;
    const chained = ts.isPropertyAccessExpression(up) && up.expression === at && ts.isCallExpression(up.parent) && up.parent.expression === up;
    const passedOn =
      (ts.isConditionalExpression(up) && (up.whenTrue === at || up.whenFalse === at)) ||
      (ts.isBinaryExpression(up) && up.right === at && [ts.SyntaxKind.AmpersandAmpersandToken, ts.SyntaxKind.BarBarToken, ts.SyntaxKind.QuestionQuestionToken].includes(up.operatorToken.kind));
    if (chained) at = standingFor(up.parent);
    else if (passedOn) at = standingFor(up);
    else return ts.isExpressionStatement(up);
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

function callsACheckedRemoval(node: ts.Node | undefined): boolean {
  if (node === undefined) return false;
  if (ts.isCallExpression(node) && CHECKED_REMOVALS.includes(calleeOf(node) ?? "")) return true;
  return ts.forEachChild(node, (child) => (callsACheckedRemoval(child) ? true : undefined)) ?? false;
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

/** True when the file makes an instance: `command("fresh" | "up", …)`, `upSignalledOnceAContainerShows(…)`, `makeInstance(…)` or `theBenchCommand(…)`. */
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
    const ending = `an afterAll that does not end by ${CHECKED_REMOVALS.join(" or ")}`;
    for (const hook of hooks) if (!callsACheckedRemoval(hook.arguments[0])) offences.push([lineOf(hook), ending]);
  }
  for (const call of calls) {
    const removal = removalOf(call);
    if (removal === undefined) continue;
    const discarded = CHECKED_REMOVALS.includes(removal) && thrownAway(call);
    const how =
      swallowedAlongItsChain(call) ??
      (underVoid(call) ? "void" : inATryWhoseCatchDoesNothing(call) ? "a catch that does nothing" : discarded ? "neither awaited nor returned" : undefined);
    if (how !== undefined) offences.push([lineOf(call), `${removal} whose failure is not seen: ${how}`]);
  }
  return offences.sort(([one], [other]) => one - other).map(([line, what]) => `${line} ${what}`);
}

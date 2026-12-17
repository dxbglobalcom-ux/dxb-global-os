import { isBuiltin } from "node:module";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import ts from "typescript";

export function dependencies(json: string) {
  const pkg = JSON.parse(json);
  return ["dependencies", "optionalDependencies", "peerDependencies", "bundledDependencies", "bundleDependencies"]
    .filter(field => pkg[field] === true || Object.keys(pkg[field] ?? {}).length);
}

export function sources(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap(item => {
    if (item.name === "node_modules") return [];
    const path = join(dir, item.name);
    if (item.isDirectory()) return sources(path);
    return /\.[cm]?[jt]sx?$/.test(item.name) ? [readFileSync(path, "utf8")] : [];
  });
}

function walk(node: ts.Node, visit: (node: ts.Node) => void) {
  visit(node);
  ts.forEachChild(node, child => walk(child, visit));
}

const tree = (text: string) => ts.createSourceFile("part.ts", text, ts.ScriptTarget.Latest, true);

export function forbidden(text: string) {
  const bad: string[] = [];
  walk(tree(text), node => {
    let source: ts.Expression | undefined;
    if (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) source = node.moduleSpecifier;
    if (ts.isExternalModuleReference(node)) source = node.expression;
    if (ts.isCallExpression(node) && ["import", "require", "module.require", "process.getBuiltinModule"]
      .includes(node.expression.getText())) source = node.arguments[0];
    if (!source) return;
    if (!ts.isStringLiteralLike(source)) { bad.push(source.getText()); return; }
    const name = source.text;
    if (/^\.{1,2}\//.test(name)) {
      if (name.startsWith("../") && /(?:database|bench|chain|network|postgres)/i.test(name)) bad.push(name);
      return;
    }
    const base = name.replace(/^node:/, "").split("/")[0];
    if (!isBuiltin(name) || /^(net|tls|http2?|https|dgram|dns|sqlite|child_process|cluster)$/.test(base))
      bad.push(name);
  });
  return bad;
}

function method(expr: ts.Expression) {
  return ts.isPropertyAccessExpression(expr) ? expr.name.text : expr.getText();
}

// Trace direct paths, aliases and opened handles from the objects folder.
// Runtime inventory and fault cases cover mutations behind indirect calls.
export function mutations(text: string) {
  const source = tree(text);
  const names = new Set<ts.VariableDeclaration>();
  const scope = (node: ts.Node) => ts.findAncestor(node, ancestor =>
    ts.isBlock(ancestor) || ts.isSourceFile(ancestor));
  const aliases = new Map<string, string>();
  const bindings: ts.VariableDeclaration[] = [];
  const calls: ts.CallExpression[] = [];
  walk(source, node => {
    if (ts.isImportSpecifier(node) && node.propertyName) aliases.set(node.name.text, node.propertyName.text);
    if (ts.isVariableDeclaration(node) && node.initializer) bindings.push(node);
    if (ts.isCallExpression(node)) calls.push(node);
  });
  function stored(expr?: ts.Expression) {
    if (!expr) return false;
    let found = false;
    walk(expr, node => {
      if (ts.isIdentifier(node)) {
        if (/^(objects|objectsDir|objectPath)$/.test(node.text)) found = true;
        for (const binding of names) {
          if (binding.name.getText() !== node.text) continue;
          const owner = scope(binding);
          if (owner && ts.findAncestor(node, ancestor => ancestor === owner)) found = true;
        }
      }
      if (ts.isStringLiteralLike(node) || ts.isTemplateHead(node) || ts.isTemplateMiddle(node) || ts.isTemplateTail(node))
        if (/(^|\/)objects(\/|$)/.test(node.text)) found = true;
    });
    return found;
  }
  for (let count = -1; count !== names.size;) {
    count = names.size;
    for (const binding of bindings) {
      const value = binding.initializer!;
      // A file's contents and metadata do not carry its pathname.
      const call = ts.isAwaitExpression(value) ? value.expression : value;
      if (ts.isCallExpression(call) && !/^(?:join|resolve|open|openSync|realpath|objectPath)$/.test(method(call.expression))) continue;
      if (stored(value)) names.add(binding);
    }
  }
  const bad: string[] = [];
  for (const call of calls) {
    const name = method(call.expression);
    const op = (aliases.get(name) ?? name).replace(/Sync$/, "");
    const [first, second] = call.arguments;
    const receiver = ts.isPropertyAccessExpression(call.expression) ? call.expression.expression : undefined;
    const write = /^(?:unlink|rm|rmdir|truncate|ftruncate|write|writev|appendFile|writeFile|createWriteStream|chmod|fchmod|chown|utimes)$/;
    if ((write.test(op) && (stored(first) || stored(receiver))) ||
      (op === "rename" && (stored(first) || stored(second))) ||
      (["copyFile", "cp"].includes(op) && stored(second)) ||
      (op === "open" && stored(first) && second && /['"`][wa]|r\+|O_(?:TRUNC|WRONLY|RDWR|APPEND|CREAT)/.test(second.getText())))
      bad.push(call.getText());
  }
  return bad;
}

function effect(node: ts.CallExpression, aliases: Map<string, string>) {
  const name = method(node.expression);
  const op = (aliases.get(name) ?? name).replace(/Sync$/, "");
  if (op === "link") return "link";
  if (/^(?:f?sync|f?datasync)$/.test(op)) return "sync";
  if (/^(?:write|writev|writeFile|appendFile|createWriteStream|pipeline|pipe|copyFile)$/.test(op)) return "copy";
}

// Check direct sequences where the four operations are visible together.
// Helpers may be declared in any order. The child checks the actual order
// across helper calls, files, branches and asynchronous completions.
export function publicationSource(texts: string[]) {
  const operations = new Set<string>();
  const inverted: string[] = [];
  for (const text of texts) {
    const aliases = new Map<string, string>();
    walk(tree(text), node => {
      if (ts.isImportSpecifier(node) && node.propertyName) aliases.set(node.name.text, node.propertyName.text);
      if (ts.isCallExpression(node)) {
        const op = effect(node, aliases);
        if (op) operations.add(op);
      }
      if (!ts.isBlock(node) && !ts.isSourceFile(node)) return;
      const direct: string[] = [];
      for (const statement of node.statements) {
        if (!ts.isExpressionStatement(statement)) continue;
        const expr = statement.expression;
        const call = ts.isAwaitExpression(expr) ? expr.expression : expr;
        if (!ts.isCallExpression(call)) continue;
        const op = effect(call, aliases);
        if (op) direct.push(op);
      }
      if (direct.length === 4 && direct.includes("copy") && direct.includes("link") &&
          direct.filter(op => op === "sync").length === 2 && direct.join(" ") !== "copy sync link sync")
        inverted.push(direct.join(" "));
    });
  }
  return { operations, inverted };
}

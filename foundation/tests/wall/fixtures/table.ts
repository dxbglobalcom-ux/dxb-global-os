import ts from "typescript";
import { join } from "node:path";
import { sdkDir } from "./installed.ts";

export const given = ["tools", "mcpServers", "model", "systemPrompt", "effort", "thinking", "maxTurns",
  "outputFormat", "includePartialMessages", "abortController", "stderr"];
export const fixed = ["allowedTools", "permissionMode", "permissionPrompts", "settingSources", "strictMcpConfig",
  "persistSession", "verbatimPrompts", "extraArgs", "cwd", "env", "spawnClaudeCodeProcess"];

// Ask the compiler for all properties, including optional ones. Compile a
// separate exhaustive assignment in memory, removing a property for the control.
export function optionNames() {
  const file = join(sdkDir, "sdk.d.ts");
  const program = ts.createProgram([file], { noEmit: true, skipLibCheck: true, types: [] });
  const checker = program.getTypeChecker();
  const declaration = program.getSourceFile(file)!.statements.find(
    (node): node is ts.TypeAliasDeclaration => ts.isTypeAliasDeclaration(node) && node.name.text === "Options");
  return checker.getTypeAtLocation(declaration!).getProperties().map(p => p.name).sort();
}

export function diagnostics(table: Record<string, unknown>) {
  const config = { noEmit: true, skipLibCheck: true, types: [], module: ts.ModuleKind.NodeNext };
  const host = ts.createCompilerHost(config);
  const read = host.readFile;
  const file = join(sdkDir, "trial.mts");
  host.readFile = path => path === file ?
    `import type { Options } from "@anthropic-ai/claude-agent-sdk";
     const policy: Record<keyof Options, "given" | "fixed" | "refused"> = ${JSON.stringify(table)};` : read(path);
  const program = ts.createProgram([file], config, host);
  return program.getSemanticDiagnostics(program.getSourceFile(file)).map(d => ts.flattenDiagnosticMessageText(d.messageText, "\n"));
}

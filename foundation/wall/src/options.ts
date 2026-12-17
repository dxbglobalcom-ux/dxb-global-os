import type { Options, SpawnOptions, SpawnedProcess } from "@anthropic-ai/claude-agent-sdk";
import { fields, integer, text, WallRefused, type Given } from "./contract.ts";
import { RUNTIME_OPTIONS } from "./policy.ts";
import { common } from "./rooms.ts";

const env = {
  ...common, CLAUDE_CONFIG_DIR: "/seat/cfg", HTTPS_PROXY: "http://127.0.0.1:3128",
  CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC: "1", CLAUDE_CODE_DISABLE_ATTACHMENTS: "1",
  ENABLE_CLAUDEAI_MCP_SERVERS: "false",
};
const names = [...Object.keys(env), "CLAUDE_CODE_ENTRYPOINT", "CLAUDE_AGENT_SDK_VERSION",
  "CLAUDE_CODE_SDK_READS_SESSION_STATE", "BUN_ENABLE_CRASH_REPORTING"];

export function environment(input: SpawnOptions["env"]) {
  if (!fields(input, names, true) || !names.every(name => text(input[name])) ||
    Object.entries(env).some(([k, v]) => input[k] !== v)) throw new WallRefused("environment");
  return Object.fromEntries(names.map(name => [name, input[name]!]));
}

const allowed = Object.entries(RUNTIME_OPTIONS).filter(([, rule]) => rule === "given").map(([name]) => name);

function valid(given: Given) {
  if (!fields(given, allowed)) return false;
  const { tools = [], mcpServers = {}, model, systemPrompt, thinking, effort, maxTurns, outputFormat,
    includePartialMessages, abortController, stderr } = given;
  if (!Array.isArray(tools) || new Set(tools).size !== tools.length ||
    !mcpServers || typeof mcpServers !== "object" || Array.isArray(mcpServers)) return false;
  const servers = new Set<string>();
  for (const name of tools) {
    const parts = typeof name === "string" && /^mcp__([a-zA-Z0-9._-]+?)__[a-zA-Z0-9._-]+$/.exec(name);
    if (!parts || !Object.hasOwn(mcpServers, parts[1])) return false;
    servers.add(parts[1]);
  }
  for (const [name, config] of Object.entries(mcpServers)) {
    if (!servers.has(name) || config?.type !== "sdk" || config.name !== name || !config.instance) return false;
  }
  if (thinking !== undefined && (!thinking || !["adaptive", "enabled", "disabled"].includes(thinking.type) ||
    ("budgetTokens" in thinking && !integer(thinking.budgetTokens, 1)) ||
    ("display" in thinking && !["summarized", "omitted"].includes(thinking.display!)))) return false;
  return (model === undefined || text(model)) &&
    (systemPrompt === undefined || typeof systemPrompt === "string") &&
    (effort === undefined || ["low", "medium", "high", "xhigh", "max"].includes(effort)) &&
    (maxTurns === undefined || integer(maxTurns, 1)) &&
    (outputFormat === undefined || (outputFormat?.type === "json_schema" && outputFormat.schema !== null &&
      typeof outputFormat.schema === "object" && !Array.isArray(outputFormat.schema))) &&
    (includePartialMessages === undefined || typeof includePartialMessages === "boolean") &&
    (abortController === undefined || abortController instanceof AbortController) &&
    (stderr === undefined || typeof stderr === "function");
}

export function configure(given: Given, start: (request: SpawnOptions, offer: Given) => SpawnedProcess): Options {
  if (!valid(given)) throw new WallRefused("option");
  const { tools = [], ...rest } = given;
  const offer = { tools: [...tools], model: rest.model, mcpServers: { ...rest.mcpServers }, stderr: rest.stderr,
    outputFormat: rest.outputFormat };
  const options: Options = {
    ...rest, tools: [], allowedTools: [...tools], permissionMode: "dontAsk", permissionPrompts: "none",
    settingSources: [], strictMcpConfig: true, persistSession: false, verbatimPrompts: true,
    extraArgs: { "disable-slash-commands": null }, cwd: "/work", env: { ...env },
    spawnClaudeCodeProcess: request => start(request, offer),
  };
  for (const value of [options.tools, options.allowedTools, options.settingSources, options.extraArgs, options.env]) {
    Object.freeze(value);
  }
  return Object.freeze(options);
}

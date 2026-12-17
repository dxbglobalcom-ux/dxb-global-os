import assert from "node:assert/strict";
import { desk } from "../fixtures/sdk.ts";
import { fixed, given, optionNames } from "../fixtures/table.ts";
import { launch, marker, pass, refused, using, variant } from "../fixtures/seat.ts";
import { type Fields } from "../fixtures/contract.ts";

const env = { HOME: "/home/seat", PATH: "/usr/bin:/bin", LANG: "C.UTF-8", CLAUDE_CONFIG_DIR: "/seat/cfg",
  HTTPS_PROXY: "http://127.0.0.1:3128", CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC: "1",
  CLAUDE_CODE_DISABLE_ATTACHMENTS: "1", ENABLE_CLAUDEAI_MCP_SERVERS: "false" };
const values: Fields = { tools: [], mcpServers: {}, model: "standin", systemPrompt: "simple", effort: "high",
  thinking: { type: "disabled" }, maxTurns: 1, outputFormat: { type: "json_schema", schema: { type: "object" } },
  includePartialMessages: true, abortController: new AbortController(), stderr: () => {} };

if (variant === "allowed") {
  for (const name of given) await using(async wall => {
    const options = wall.options({ [name]: values[name] });
    assert.equal(JSON.stringify(options).includes(marker), false, "login in options");
    assert.equal(typeof options.spawnClaudeCodeProcess, "function");
    assert.deepEqual(options.tools, []);
    assert.deepEqual(options.allowedTools, []);
    assert.equal(options.permissionMode, "dontAsk");
    assert.equal(options.permissionPrompts, "none");
    assert.deepEqual(options.settingSources, []);
    assert.equal(options.strictMcpConfig, true);
    assert.equal(options.persistSession, false);
    assert.equal(options.verbatimPrompts, true);
    assert.deepEqual(options.extraArgs, { "disable-slash-commands": null });
    assert.equal(options.cwd, "/work");
    assert.deepEqual(options.env, env);
    for (const key of Object.keys(options)) assert([...fixed, ...given].includes(key), key);
    if (name !== "tools") assert.deepEqual(options[name as keyof typeof options], values[name], name);
    await refused("used", () => wall.options({}));
  }, { hands: [], folder: null });
} else if (variant === "environment") {
  for (const change of [{ EXTRA: "1" }, { HOME: "/" }, { HTTPS_PROXY: "" }, { CLAUDE_CODE_OAUTH_TOKEN: "x" }]) {
    await using(async wall => {
      const options = wall.options({});
      await refused("environment", () => options.spawnClaudeCodeProcess!(launch(options, [], change)));
    }, { hands: [], folder: null });
  }
} else {
  const tools = ["mcp__desk__touch"];
  const mcpServers = { desk: desk(() => {}) };
  const invalid: Fields[] = [
    { systemPrompt: { type: "preset", preset: "claude_code" } }, { systemPrompt: ["prompt"] },
    { tools }, { mcpServers }, { tools: ["Bash"], mcpServers }, { tools: "all" },
    { tools: [...tools, ...tools], mcpServers }, { tools: ["mcp__desk__*"], mcpServers },
    { tools: ["mcp__other__touch"], mcpServers }, { tools: ["mcp__desk__"], mcpServers },
    ...["http", "sse", "stdio", "ws", "other", undefined].map(type =>
      ({ tools, mcpServers: { desk: { type, url: "http://127.0.0.1", command: "true" } } })),
    ...[...optionNames(), "unknown"].filter(name => !given.includes(name)).map(name => ({ [name]: true })),
  ];
  for (const entry of invalid) {
    await using(async wall => {
      await refused("option", () => wall.options(entry), Object.keys(entry).join(","));
    }, { hands: [], folder: null });
  }
}
pass();

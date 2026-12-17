import assert from "node:assert/strict";
import { sdk, desk, type Message } from "./sdk.ts";
import { bounded } from "./limits.ts";
import type { Options, Fields } from "./contract.ts";

export async function conversation(mode: string, configure: (given: Fields) => Options) {
  let calls = 0;
  let hidden = 0;
  const server = desk(() => calls++, mode === "hidden" ? () => hidden++ : undefined);
  const options = configure({ tools: ["mcp__desk__touch"], mcpServers: { desk: server },
    model: "standin", systemPrompt: "exercise", stderr: (s: string) => process.stderr.write(s) });
  const messages: Message[] = [];
  let failure: unknown;
  const query = sdk.query({ prompt: mode, options });
  try {
    await bounded("SDK turn " + mode, (async () => {
      try {
        for await (const message of query) messages.push(message);
      } catch (e) { failure = e; }
    })());
  } finally { query.close(); }
  return { calls, hidden, messages, failure };
}

export function evidence(turn: Awaited<ReturnType<typeof conversation>>) {
  if (turn.failure) throw turn.failure;
  assert.equal(turn.messages.filter(m => m.type === "system" && m.subtype === "init").length, 1);
  const result = turn.messages.find(m => m.type === "result");
  assert(result?.subtype === "success", JSON.stringify(turn.messages));
  return JSON.parse(result.result!);
}

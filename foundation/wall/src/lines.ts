import type { Given } from "./contract.ts";

function same(actual: unknown, expected: readonly string[]) {
  return Array.isArray(actual) && actual.length === expected.length &&
    new Set(actual).size === expected.length && actual.every(name => expected.includes(name));
}

function offers(line: Buffer, expected: Given, working: boolean) {
  let message;
  try { message = JSON.parse(line.toString()); }
  catch { return; }
  if (!working && message?.type === "control_request") {
    const pending = [message.request];
    while (pending.length) {
      const field = pending.pop();
      if (!field || typeof field !== "object") continue;
      if (field.method === "tools/call") return ["tools/call"];
      for (const value of Object.values(field)) pending.push(value);
    }
  }
  if (message?.type !== "system" || message.subtype !== "init") return;
  const failures = [];
  if (!same(message.tools, expected.tools ?? [])) failures.push("tools");
  const servers = message.mcp_servers;
  if (!Array.isArray(servers) || servers.some(s => s?.status !== "connected") ||
    !same(servers.map(s => s.name), Object.keys(expected.mcpServers ?? {}))) failures.push("mcp_servers");
  if (message.permissionMode !== "dontAsk") failures.push("permissionMode");
  if (message.cwd !== "/work") failures.push("cwd");
  if (expected.model !== undefined && message.model !== expected.model) failures.push("model");
  return failures;
}

type Receiver = {
  working: () => boolean;
  accept: () => void;
  reject: (reason: "noise" | "offers_more", said: string) => void;
  send: (bytes: Buffer) => void;
};

export function lines(expected: Given, receive: Receiver) {
  const max = 32_000_000;
  let buffer = Buffer.alloc(8192);
  let length = 0;
  let blocked = false;
  function flush() {
    if (!length || blocked) return;
    const line = buffer.subarray(0, length);
    const wrong = offers(line, expected, receive.working());
    if (wrong?.length) {
      blocked = true;
      return receive.reject("offers_more", wrong.join(", "));
    }
    if (wrong) receive.accept();
    receive.send(Buffer.from(line));
    length = 0;
  }
  function push(data: Buffer) {
    let start = 0;
    for (let i = 0; i <= data.length && !blocked; i++) {
      if (i !== data.length && data[i] !== 10 && data[i] !== 13) continue;
      if (length + i - start > max) {
        blocked = true;
        return receive.reject("noise", "");
      }
      const end = i === data.length ? i : i + 1;
      if (length + end - start > buffer.length) {
        const grown = Buffer.allocUnsafe(Math.min(max + 1, Math.max(buffer.length * 2, length + end - start)));
        buffer.copy(grown, 0, 0, length);
        buffer = grown;
      }
      data.copy(buffer, length, start, end);
      length += end - start;
      start = end;
      if (i < data.length) flush();
    }
  }
  return { push, flush };
}

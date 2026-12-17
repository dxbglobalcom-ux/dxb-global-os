import type { Given } from "./contract.ts";

function same(actual: unknown, expected: readonly string[]) {
  return Array.isArray(actual) && actual.length === expected.length &&
    new Set(actual).size === expected.length && actual.every(name => expected.includes(name));
}

function offers(line: Buffer, expected: Given, working: boolean) {
  let message;
  try { message = JSON.parse(line.toString()); }
  catch { return; }
  if (message?.type === "control_request") {
    const request = message.request;
    const server = request?.server_name;
    const pending = [working ? request?.message : request];
    while (pending.length) {
      const field = pending.pop();
      if (!field || typeof field !== "object") continue;
      if (field.method === "tools/call") {
        const tool = field.params?.name;
        if (!working || typeof server !== "string" || !Object.hasOwn(expected.mcpServers ?? {}, server) ||
          typeof tool !== "string" || !expected.tools?.includes(`mcp__${server}__${tool}`)) {
          return [`tools/call mcp__${server}__${tool}`];
        }
      }
      // Arguments of a granted call are data, even when they resemble a request.
      if (!working || Array.isArray(field)) {
        for (const value of Object.values(field)) pending.push(value);
      }
    }
  }
  if (message?.type !== "system" || message.subtype !== "init") return;
  const failures = [];
  const tools = expected.tools ?? [];
  const wanted = expected.outputFormat ? [...tools, "StructuredOutput"] : tools;
  if (!same(message.tools, wanted)) {
    const shown: unknown[] = Array.isArray(message.tools) ? message.tools : [];
    const extra = shown.filter((name, i) => !wanted.includes(String(name)) || shown.indexOf(name) !== i);
    const lacking = wanted.filter(name => !shown.includes(name));
    failures.push(["tools", ...extra.map(name => "+" + name), ...lacking.map(name => "-" + name)].join(" "));
  }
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

// A rolling minute at millisecond resolution, independent of the number of writes.
function minute() {
  const buckets = new Uint32Array(60_000);
  let last = 0, total = 0;
  return (bytes: number) => {
    const now = Math.floor(performance.now());
    for (let t = last + 1; t <= Math.min(now, last + buckets.length); t++) {
      const i = t % buckets.length;
      total -= buckets[i];
      buckets[i] = 0;
    }
    last = now;
    buckets[now % buckets.length] += bytes;
    total += bytes;
    return total > 256_000_000;
  };
}

export function escapeSeparators(text: string) {
  return text.replaceAll("\u2028", "\\u2028").replaceAll("\u2029", "\\u2029");
}

export function lines(expected: Given, receive: Receiver) {
  const max = 32_000_000;
  let buffer = Buffer.alloc(8192);
  let length = 0;
  let blocked = false;
  const overBudget = minute();
  function flush() {
    if (!length || blocked) return;
    const line = buffer.subarray(0, length);
    const wrong = offers(line, expected, receive.working());
    if (wrong?.length) {
      blocked = true;
      return receive.reject("offers_more", wrong.join(", ").slice(0, 300));
    }
    if (wrong) receive.accept();
    if (line.includes("\u2028") || line.includes("\u2029")) {
      receive.send(Buffer.from(escapeSeparators(line.toString())));
    } else receive.send(Buffer.from(line));
    length = 0;
  }
  function push(data: Buffer) {
    if (blocked) return;
    if (overBudget(data.length)) {
      blocked = true;
      return receive.reject("noise", "");
    }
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

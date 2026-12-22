import { expect } from "vitest";
import { request, type IncomingMessage } from "node:http";
import { once } from "node:events";
import { join } from "node:path";
import { temp } from "./fixtures";

export function options() {
  return {
    port: 0,
    recordPath: join(temp(), "jobs.json"),
    sessionsDir: temp(),
    liveDir: temp(),
    procDir: temp(),
    stateDir: temp(),
    talksDir: temp(),
    repository: temp(),
    keepFrom: "2026-12-07",
    model: { model: "sample-2", effort: "high" },
    takeWithin: 1500,
    answerWithin: 2000,
  };
}
export type Server = { key: string; port: number; url: string; close: () => Promise<void> };
type Call = { method?: string; body?: string; headers?: Record<string, string>; anonymous?: boolean };
export function client(server: Server) {
  const sockets = new Set<IncomingMessage>();
  async function send(path: string, options: Call = {}) {
    const headers: Record<string, string> = {};
    if (!options.anonymous) headers["X-Open-Jobs-Key"] = server.key;
    if (options.body !== undefined) headers["Content-Type"] = "application/json";
    const response = await new Promise<IncomingMessage>((resolve, reject) => {
      const req = request(
        {
          hostname: "127.0.0.1",
          port: server.port,
          path,
          agent: false,
          method: options.method ?? (options.body === undefined ? "GET" : "POST"),
          headers: { ...headers, ...options.headers },
        },
        resolve,
      );
      req.once("error", reject);
      req.setTimeout(4000, () => req.destroy(new Error("No response for " + path.split("?")[0])));
      req.end(options.body);
    });
    response.setTimeout(0);
    sockets.add(response);
    response.once("close", () => sockets.delete(response));
    expect(Object.keys(response.headers).some((key) => key.startsWith("access-control-allow-"))).toBe(false);
    return response;
  }
  async function call(path: string, status = 200, options: Call = {}) {
    const res = await send(path, options);
    expect(res.statusCode, path.split("?")[0]).toBe(status);
    const chunks: Buffer[] = [];
    for await (const chunk of res) chunks.push(chunk);
    const bytes = Buffer.concat(chunks);
    const text = bytes.toString("utf8");
    return { headers: res.headers, bytes, text, json: () => JSON.parse(text) };
  }
  async function stream() {
    const res = await send("/api/stream?key=" + server.key, { anonymous: true });
    expect(res.statusCode).toBe(200);
    expect(res.headers["content-type"]).toMatch(/^text\/event-stream/);
    const end = once(res, "close");
    const states: any[] = [];
    let buffer = "";
    let failure: unknown;
    let notify = () => {};
    res.setEncoding("utf8");
    res.on("data", (chunk) => {
      buffer += chunk;
      const lines = buffer.split("\n");
      buffer = lines.pop()!;
      for (const line of lines) {
        if (!line.startsWith("data:")) continue;
        try {
          states.push(JSON.parse(line.slice(5)));
        } catch (e) {
          failure = e;
        }
      }
      notify();
    });
    async function until(predicate: (state: any) => boolean = () => true, ms = 2000) {
      const deadline = performance.now() + ms;
      while (true) {
        if (failure) throw failure;
        while (states.length) {
          const state = states.shift();
          if (predicate(state)) return state;
        }
        await new Promise<void>((resolve, reject) => {
          const timeout = setTimeout(
            () => reject(new Error("Missing stream state within " + ms + " ms")),
            deadline - performance.now(),
          );
          notify = () => {
            clearTimeout(timeout);
            resolve();
          };
        });
      }
    }
    return { until, end };
  }
  const get = async (path = "/api/state") => (await call(path)).json();
  const post = async (path: string, data: object, status = 200) =>
    (await call("/api/" + path, status, { body: JSON.stringify(data) })).json();
  return {
    call,
    get,
    post,
    stream,
    disconnect() {
      for (const res of sockets) res.destroy();
    },
  };
}

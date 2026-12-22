import { afterEach, expect, it } from "vitest";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { job, load, script, temp } from "./support/fixtures";
import { client, options, type Server } from "./support/http";

let server: Server | undefined;
afterEach(async () => { await server?.close(); server = undefined; });
async function boot(more = {}) {
  const { startServer } = await load("server");
  server = (await startServer({ ...options(), ...more })) as Server;
  return client(server);
}

it("80. every part the office's code asks for is served", async () => {
  const http = await boot();
  const seen = new Set<string>(), left = ["/main.js"];
  while (left.length) {
    const path = left.pop()!;
    if (seen.has(path) || path.startsWith("/lib/")) continue;
    seen.add(path);
    const { text, headers } = await http.call(path, 200, { anonymous: true });
    expect(headers["content-type"], path).toContain("text/javascript");
    for (const [, name] of text.matchAll(/from ['"]\.(\/[^'"]+)['"]/g)) left.push(name);
  }
  expect(seen.size).toBeGreaterThan(10);
});
it("80. of the room only its own files are served, whole and as they are", async () => {
  const room = temp(), bytes = Buffer.from([0, 255, 128, 10, 13]);
  for (const folder of ["data", "lib", "tex"]) mkdirSync(join(room, folder));
  writeFileSync(join(room, "tex/pano.jpg"), bytes);
  writeFileSync(join(room, "data/notes.txt"), "x");
  writeFileSync(join(room, "secret.jpg"), "x");
  const http = await boot({ roomDir: room });
  const got = await http.call("/tex/pano.jpg", 200, { anonymous: true });
  expect(got.bytes.equals(bytes)).toBe(true);
  expect(got.headers["content-type"]).toBe("image/jpeg");
  for (const path of ["/tex/absent.jpg", "/data/notes.txt", "/secret.jpg", "/tex/../secret.jpg", "/tex/%2e%2e/secret.jpg", "/tex/..%2fsecret.jpg", "/tex/", "/office/main.js", "/page/office/main.js", "/server.mjs"])
    await http.call(path, 404, { anonymous: true });
});
it("81. a job has a line for its card, at most 90 characters", async () => {
  const { changeRecord, readRecord } = await load("record");
  const path = join(temp(), "jobs.json"), who = { who: "session" };
  changeRecord(path, { kind: "add", title: "Atlas", brief: " Next words " }, who);
  changeRecord(path, { kind: "add", title: "Bare" }, who);
  expect(readRecord(path).jobs.map((j: typeof job) => j.brief)).toEqual(["Next words", ""]);
  expect(() => changeRecord(path, { kind: "set", job: "atlas", fields: { brief: "x".repeat(91) } }, who)).toThrow(/brief/);
});
it("82. every wish of the office the server can refuse has a sentence for him", async () => {
  const { TEXT } = await import("file://" + join(script("record"), "../page/strings.mjs").replaceAll(" ", "%20"));
  const code = ["server", "record"].map((n) => readFileSync(script(n), "utf8")).join("\n");
  const words = new Set([...code.matchAll(/(?:Answer\(\d+|RecordError\(|reason:)\s*,?\s*"([a-z-]+)"/g)].map((m) => m[1]));
  for (const word of [...words, "closed", "silent", "elsewhere", "failed", "not-opened", "not-trashed", "not-restored", "unreachable"]) expect(TEXT.whyNot[word], word).toMatch(/\S/);
});

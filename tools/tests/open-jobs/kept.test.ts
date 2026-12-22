import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { appendFileSync, readdirSync, renameSync, unlinkSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { a, b, answer, job, lines, load, read, sessionFile, temp, user } from "./support/fixtures";
import { client, options, type Server } from "./support/http";

// The second round, cases 57, 59 and 62: what a talk's file held is never lost, and a value learned later is hidden in it.
const word = "Zorb" + "lat77";
const id = (n: number) => `00000000-0000-4000-8000-00000000000${n}`;
const said = (n: number, text: string) => user(text, { uuid: id(n) });
const told = (n: number, text: string) => ({ ...answer(text, "msg-" + n), uuid: id(n) });

let talks: any, files: any, sessions: string, folder: string;
beforeEach(async () => {
  talks = await load("talks");
  files = await load("talk-file");
  sessions = temp();
  folder = join(temp(), "archive");
});
const write = (...rows: unknown[]) => writeFileSync(sessionFile(sessions), lines(...rows));
const names = (path: string) => readdirSync(dirname(path)).sort();
async function kept() {
  const talk = new talks.Talk(sessionFile(sessions)); // a new one each time: the server may have been down between
  await talk.catchUp();
  return files.keepTalk(folder, talk);
}

it("57. a cut session file leaves the longer file beside the new one, word for word", async () => {
  write(said(1, "Question"), told(2, "The long answer"), said(3, "Thanks"));
  const { path } = await kept();
  const before = read(path);
  write(said(1, "Question"));
  expect((await kept()).path).toBe(path);
  expect(read(path)).not.toContain("The long answer");
  const beside = path.replace(/\.md$/, " (önceki hâli).md");
  expect(names(path)).toEqual([path, beside].map((p) => p.slice(dirname(path).length + 1)).sort());
  expect(read(beside)).toBe(before.replace("<!-- dxb-talk {", "<!-- dxb-talk-earlier {"));
  expect(files.keptTalks(folder).get(a).path).toBe(path);
  write(said(4, "Another beginning"));
  await kept();
  const now = files.keptTalks(folder).get(a).path;
  expect(read(now)).toContain("Another beginning");
  expect(read(beside)).toContain("The long answer");
  expect(names(path)).toHaveLength(3);
});
it("57. a replaced session file as long as before leaves the earlier one beside", async () => {
  write(said(1, "Question"), told(2, "First answer"));
  const { path } = await kept();
  write(said(1, "Question"), told(5, "Other answer"));
  await kept();
  expect(read(path)).toContain("Other answer");
  expect(read(path.replace(/\.md$/, " (önceki hâli).md"))).toContain("First answer");
});
it("57. a talk that grew, got another title or hid a word leaves one file", async () => {
  const talk = new talks.Talk(sessionFile(sessions));
  write(said(1, "Question"));
  await talk.catchUp();
  const { path } = files.keepTalk(folder, talk);
  appendFileSync(sessionFile(sessions), lines(told(2, "Yes, " + word), said(3, "parolam " + word), { type: "custom-title", customTitle: "Named" }));
  await talk.catchUp();
  const now = files.keepTalk(folder, talk);
  expect(names(path)).toEqual([now.path.slice(dirname(path).length + 1)]);
  expect(read(now.path)).toContain("Yes, [gizli]");
});
it("57. a file of the first version, without the held line, is kept beside when it knew more", async () => {
  write(said(1, "Question"), told(2, "Later answer"));
  const { path } = await kept();
  writeFileSync(path, read(path).replace(/\n<!-- dxb-held .*-->/, ""));
  write(said(1, "Question"));
  await kept();
  expect(read(path.replace(/\.md$/, " (önceki hâli).md"))).toContain("Later answer");
});
it("57. a file rewritten in place at the same or a greater size is read from the start", async () => {
  const talk = new talks.Talk(sessionFile(sessions));
  write(said(1, "Aaaa"), told(2, "Bbbb"));
  await talk.catchUp();
  write(said(1, "Aaaa"), told(3, "Cccc"));
  expect(await talk.catchUp()).toBe(true);
  expect(talk.lastAnswer.text).toBe("Cccc");
  write(said(1, "Aaaa"), told(4, "Dddd"), said(5, "And more"));
  await talk.catchUp();
  expect(talk.entries.map((e: any) => e.text)).toEqual(["Aaaa", "Dddd", "And more"]);
});

// ── With the server ──
let server: Server | undefined, dirs: ReturnType<typeof options>, http: ReturnType<typeof client>;
async function boot() {
  const { startServer } = await load("server");
  server = (await startServer(dirs)) as Server;
  http = client(server);
}
async function stop() {
  http?.disconnect();
  await server?.close();
  server = undefined;
}
afterEach(stop);
const rowOf = async (talk: string) => (await http.get()).talks.find((t: any) => t.id === talk);
const soon = (test: () => Promise<void>) => vi.waitFor(test, { timeout: 5000, interval: 30 });
const allFiles = () =>
  readdirSync(dirs.talksDir, { recursive: true, withFileTypes: true }).filter((f) => f.isFile()).map((f) => join(f.parentPath, f.name));

it("57. a session file emptied while the server runs leaves the talk readable", async () => {
  dirs = options();
  writeFileSync(sessionFile(dirs.sessionsDir), lines(said(1, "Question"), told(2, "Answer")));
  await boot();
  await soon(async () => expect((await rowOf(a))?.file).toBeTruthy());
  const { title, file, began } = await rowOf(a);
  const fresh = join(temp(), "empty");
  writeFileSync(fresh, "\n");
  renameSync(fresh, sessionFile(dirs.sessionsDir));
  await soon(async () => expect((await http.get("/api/talk/" + a)).markdown).toContain("Answer"));
  expect(await rowOf(a)).toMatchObject({ title, file, began });
});
it.each(["", " restarted"])("59. a value learned later leaves the kept files, their names and an open page (%s)", async (restarted) => {
  dirs = options();
  const plain = "zorb" + "lat"; // letters alone: said directly
  writeFileSync(
    sessionFile(dirs.sessionsDir),
    lines(said(1, "Use " + plain), told(2, "Seen " + plain), { type: "custom-title", customTitle: "About " + plain }),
  );
  await boot();
  await soon(async () => expect((await rowOf(a))?.file).toContain(plain));
  const { textMark, answered } = await rowOf(a);
  const { file } = await rowOf(a);
  const earlier = file.replace(/\.md$/, " (önceki hâli).md");
  writeFileSync(earlier, read(file).replace("dxb-talk {", "dxb-talk-earlier {"));
  writeFileSync(join(dirname(file), ".left.99.tmp"), plain);
  await stop();
  if (!restarted) unlinkSync(sessionFile(dirs.sessionsDir));
  await boot();
  await soon(async () => expect(await rowOf(a)).toBeDefined());
  const mark = (await rowOf(a)).textMark;
  if (restarted) expect(mark).toBe(textMark);
  writeFileSync(sessionFile(dirs.sessionsDir, b), lines(said(3, "parolam: " + plain)));
  await soon(async () => {
    const row = await rowOf(a);
    expect(row).toMatchObject({ title: "About [gizli]", answered: restarted ? answered : null });
    expect(row.textMark).not.toBe(mark);
    for (const path of allFiles()) {
      expect(path).not.toContain(plain);
      expect(read(path)).not.toContain(plain);
    }
  });
  const talk = await http.get("/api/talk/" + a);
  expect(JSON.stringify(talk)).not.toContain(plain);
  expect(allFiles().filter((p) => read(p).includes("Seen [gizli]"))).toHaveLength(2);
}, 15000);
it("59. after a restart the kept hashes hide a letters-only and a digits-only value in new talks", async () => {
  const hiddenPath = join(temp(), "hidden.json");
  const [letters, digits] = ["zorb" + "lat", "48" + "1205"];
  write(said(1, `parolam: ${letters}`), said(2, `pin ${digits}`));
  await new talks.TalkShelf({ sessionsDir: sessions, hiddenPath }).look();
  expect(read(hiddenPath)).not.toMatch(new RegExp(`${letters}|${digits}`));
  const other = temp();
  writeFileSync(sessionFile(other, b), lines(said(3, `Was it ${letters} or ${digits}? ordinary words 2026`)));
  const shelf = new talks.TalkShelf({ sessionsDir: other, hiddenPath });
  await shelf.look();
  expect(shelf.talks.get(b).entries[0].text).toBe("Was it [gizli] or [gizli]? ordinary words 2026");
});
it("65. without keepFrom the talks from 30 November on are kept, older ones are not", async () => {
  dirs = options();
  delete (dirs as any).keepFrom;
  writeFileSync(dirs.recordPath, JSON.stringify({ version: 1, jobs: [job] }));
  const at = (day: number) => ({ timestamp: new Date(2026, 10, day, 12).toISOString() });
  writeFileSync(sessionFile(dirs.sessionsDir, a), lines(user("Thirtieth", at(30))));
  writeFileSync(sessionFile(dirs.sessionsDir, b), lines(user("Day before", at(29))));
  await boot();
  await soon(async () => {
    expect((await rowOf(a)).file).toBeTruthy();
    expect((await rowOf(b)).file).toBeNull();
  });
});

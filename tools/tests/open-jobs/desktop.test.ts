import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { chmodSync, existsSync, mkdirSync, readdirSync, renameSync, rmSync, symlinkSync, truncateSync, utimesSync, writeFileSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { load, read, temp } from "./support/fixtures";
import { client, options, type Server } from "./support/http";

// His Desktop, cases 67 to 70. A made-up Desktop and a made-up `gio`: nothing is opened and nothing goes to a real trash.
let folder: string, bin: string, runs: string[][], failing: string | null, listing: [string, string][];
const OUTSIDE = [
  ...["systemd-run", "--user", "--wait", "--quiet", "--collect", "--description=dxb-open-jobs"],
  ...["-p", "KillMode=process", "-p", "StandardOutput=null", "-p", "StandardError=null", "--"],
];
/** Does with the made-up trash what `gio trash` does with the real one. */
async function run(program: string, args: string[]) {
  runs.push([program, ...args]);
  if (failing && args.includes(failing)) throw new Error("it failed at " + args.at(-1));
  if (program !== "gio") return "";
  const [, second, third] = args;
  if (second === "--list") return listing.map((row) => row.join("\t") + "\n").join("");
  if (second === "--restore") {
    const at = listing.findIndex(([address]) => address === third);
    if (at === -1 || existsSync(listing[at][1])) throw new Error("not restored");
    renameSync(join(bin, third.slice("trash:///".length)), listing[at][1]);
    listing.splice(at, 1);
    return "";
  }
  const name = `thing-${runs.length}`;
  renameSync(second, join(bin, name));
  listing.push(["trash:///" + name, second]);
  return "";
}
const NOON = 1766300000;
const put = (name: string, text = "words", minute = 0) => {
  const path = join(folder, name);
  writeFileSync(path, text);
  utimesSync(path, NOON + minute * 60, NOON + minute * 60);
  return path;
};
const launcher =
  "[Desktop Entry]\nType=Application\nName=Film Maker\nName[tr]=Film Yapıcı\nComment=Makes films\nExec=/bin/false\n[Desktop Action New]\nName=Wrong\n";
beforeEach(() => {
  [folder, bin, runs, failing, listing] = [temp(), temp(), [], null, []];
});
const desk = async () => new (await load("desktop")).Desktop({ folder, run });

it("67. the top level alone, each with a plain kind, its size where it is cheap, the newest first", async () => {
  chmodSync(put("maker.desktop", launcher, 9), 0o755);
  put("Assistant page.html", "<p>", 8);
  put("trip.MP4", "film", 7);
  put("report.final.pdf", "1234567", 6);
  put("photo.jpeg", "p", 5);
  put("song.mp3", "s", 4);
  put("things.zip", "z", 3);
  put("README", "r", 2);
  put("dressed-up.desktop", launcher, 1);
  put(".private", "no");
  put("draft.txt~", "no");
  mkdirSync(join(folder, "Big.folder"));
  writeFileSync(join(folder, "Big.folder", "inside.pdf"), "no");
  utimesSync(join(folder, "Big.folder"), NOON, NOON);
  symlinkSync(join(folder, "nowhere"), join(folder, "dangling"));
  const { items, trashed } = (await desk()).look();
  expect(trashed).toEqual([]);
  expect(items.filter((i: any) => i.name !== "dangling").map((i: any) => [i.name, i.title, i.kind, i.size, i.note])).toEqual([
    ["maker.desktop", "Film Yapıcı", "program", null, "Makes films"],
    ["Assistant page.html", "Assistant page", "page", 3, ""],
    ["trip.MP4", "trip", "film", 4, ""],
    ["report.final.pdf", "report.final", "document", 7, ""],
    ["photo.jpeg", "photo", "picture", 1, ""],
    ["song.mp3", "song", "sound", 1, ""],
    ["things.zip", "things.zip", "other", 1, ""],
    ["README", "README", "other", 1, ""],
    ["dressed-up.desktop", "dressed-up.desktop", "other", Buffer.byteLength(launcher), ""],
    ["Big.folder", "Big.folder", "folder", null, ""],
  ]);
  expect(items.find((i: any) => i.kind === "program").at).toBe(new Date((NOON + 540) * 1000).toISOString());
  expect(items.find((i: any) => i.name === "dangling")).toMatchObject({ kind: "other" });
});
it("67. a folder that is not there gives null, an empty one no items", async () => {
  expect((await desk()).look()).toEqual({ items: [], trashed: [] });
  rmSync(folder, { recursive: true });
  expect((await desk()).look()).toBeNull();
});
it("68. a program is launched and the rest opened, outside the server's service and without a shell", async () => {
  chmodSync(put("maker.desktop", launcher), 0o755);
  put('a "b" $(c).html');
  put("dressed-up.desktop", launcher);
  const d = await desk();
  for (const [name, word] of [["maker.desktop", "launch"], ['a "b" $(c).html', "open"], ["dressed-up.desktop", "open"]]) {
    expect(await d.open(name)).toBe(true);
    expect(runs.pop()).toEqual([...OUTSIDE, "gio", word, join(folder, name)]);
  }
  failing = "open";
  expect(await d.open('a "b" $(c).html')).toBe(false);
  expect(await d.open("gone.html")).toBeNull();
});
it("69. a thing goes to the trash and comes back, also when another of the same place was there before", async () => {
  const path = put("plan.txt", "new");
  listing.push(["trash:///older", path]);
  writeFileSync(join(bin, "older"), "old");
  const d = await desk();
  expect(await d.trash("plan.txt")).toBe(true);
  expect(runs.filter((r) => !r.includes("--list"))).toEqual([["gio", "trash", path]]);
  expect(d.look()).toEqual({ items: [], trashed: [{ name: "plan.txt", title: "plan" }] });
  writeFileSync(path, "in the way");
  expect(await d.restore("plan.txt")).toBe(false);
  expect(read(path)).toBe("in the way");
  rmSync(path);
  expect(await d.restore("plan.txt")).toBe(true);
  expect(read(path)).toBe("new");
  expect(d.look().trashed).toEqual([]);
  expect(await d.restore("plan.txt")).toBeNull();
  failing = path;
  expect(await d.trash("plan.txt")).toBe(false);
  expect(existsSync(path)).toBe(true);
  expect(d.look().trashed).toEqual([]);
});
it("69. a large folder goes and comes back as one thing", async () => {
  mkdirSync(join(folder, "films"));
  writeFileSync(join(folder, "films", "one.mp4"), "");
  truncateSync(join(folder, "films", "one.mp4"), 5e9);
  const d = await desk();
  expect(await d.trash("films")).toBe(true);
  expect(await d.restore("films")).toBe(true);
  expect(readdirSync(join(folder, "films"))).toEqual(["one.mp4"]);
});

let server: Server | undefined, http: ReturnType<typeof client>, dirs: ReturnType<typeof options>;
async function boot(more: object = { desktopDir: folder, runProgram: run }) {
  const { startServer } = await load("server");
  dirs = options();
  server = (await startServer({ ...dirs, ...more })) as Server;
  http = client(server);
}
async function stop() {
  http?.disconnect();
  await server?.close();
  server = undefined;
}
afterEach(stop);
const act = (word: string, name: unknown) => ({ act: word, name });

it("70. only names in the listing of this moment are acted on, and only by the page", async () => {
  const inside = put("page.html");
  const outside = `${basename(folder)}-outside.html`;
  writeFileSync(join(dirname(folder), outside), "no");
  put(".private");
  mkdirSync(join(folder, "a"));
  writeFileSync(join(folder, "a", "b.html"), "no");
  await boot();
  try {
    for (const name of [`../${outside}`, "a/b.html", inside, ".private", "gone.html", "./page.html", ""])
      for (const word of ["open", "trash", "restore"])
        expect(await http.post("desktop", act(word, name), 404)).toMatchObject({ error: "unknown" });
  } finally {
    rmSync(join(dirname(folder), outside));
  }
  for (const body of [act("delete", "page.html"), { act: "open" }, { ...act("open", "page.html"), path: "/etc/hosts" }, act("open", ["page.html"])])
    await http.post("desktop", body, 400);
  const body = JSON.stringify(act("trash", "page.html"));
  await http.call("/api/desktop", 403, { anonymous: true, body });
  await http.call("/api/desktop", 403, { body, headers: { Origin: "http://example.invalid" } });
  expect(runs).toEqual([]);
  expect(await http.post("desktop", act("open", "page.html"))).toEqual({ ok: true });
  expect(runs).toHaveLength(1);
});
it("70. the state follows the Desktop, and an act is seen at once", async () => {
  await boot();
  const stream = await http.stream();
  expect((await stream.until()).desktop).toEqual({ items: [], trashed: [] });
  put("later.pdf");
  const state = await stream.until((s) => s.desktop.items.length === 1, 5000);
  expect(state.desktop.items[0]).toMatchObject({ name: "later.pdf", title: "later", kind: "document" });
  expect(await http.post("desktop", act("trash", "later.pdf"))).toEqual({ ok: true });
  expect((await http.get()).desktop).toEqual({ items: [], trashed: [{ name: "later.pdf", title: "later" }] });
  failing = "--restore";
  expect(await http.post("desktop", act("restore", "later.pdf"))).toEqual({ ok: false, reason: "not-restored" });
  failing = null;
  expect(await http.post("desktop", act("restore", "later.pdf"))).toEqual({ ok: true });
  failing = join(folder, "later.pdf");
  for (const [word, reason] of [["open", "not-opened"], ["trash", "not-trashed"]])
    expect(await http.post("desktop", act(word, "later.pdf"))).toEqual({ ok: false, reason });
}, 12000);
it("70. a failing act writes no name into the log or a file of ours, and without a Desktop there is no view", async () => {
  const said: string[] = [];
  const spies = (["error", "log", "warn"] as const).map((k) =>
    vi.spyOn(console, k).mockImplementation((...words) => void said.push(words.map((w) => w?.stack ?? String(w)).join(" "))),
  );
  try {
    put("very private.pdf");
    await boot();
    failing = join(folder, "very private.pdf");
    for (const word of ["open", "trash"]) await http.post("desktop", act(word, "very private.pdf"));
    expect(said.join("\n")).not.toContain("private");
    for (const dir of [dirs.stateDir, dirs.talksDir, dirname(dirs.recordPath)])
      for (const f of readdirSync(dir, { recursive: true, withFileTypes: true }))
        if (f.isFile()) expect(read(join(f.parentPath, f.name))).not.toContain("private");
  } finally {
    spies.forEach((spy) => spy.mockRestore());
  }
  await stop();
  await boot({});
  expect((await http.get()).desktop).toBeNull();
  await http.post("desktop", act("open", "very private.pdf"), 404);
});
it("83. another thing that took the name meanwhile is not thrown away in place of the one he saw", async () => {
  put("page.html");
  await boot();
  const seen = (await http.get()).desktop.items[0].at;
  put("page.html", "another", 90);
  expect(await http.post("desktop", { ...act("trash", "page.html"), at: seen })).toEqual({ ok: false, reason: "changed" });
  expect(runs).toEqual([]);
  const now = (await http.get()).desktop.items[0].at;
  expect(now).not.toBe(seen);
  await http.post("desktop", { ...act("trash", "page.html"), at: now });
  expect(runs.length).toBeGreaterThan(0);
  await http.post("desktop", { ...act("open", "page.html"), at: now }, 400);
});

import { beforeEach, expect, it } from "vitest";
import { dirname, join } from "node:path";
import { existsSync, linkSync, readdirSync, statSync, utimesSync, writeFileSync } from "node:fs";
import { a, b, c, load, mode, read, temp } from "./support/fixtures";

const began = new Date(2026, 11, 22, 0, 30).toISOString();
const last = new Date(2026, 11, 22, 0, 41).toISOString();
const title = "Kış denemesi";
const request = { who: "ceo", at: began, text: "İlk satır\n\nİkinci **satır** 🟢" };
const reply = { who: "engineer", part: "answer", at: last, text: "First line\nLast line" };
const talk = {
  id: a,
  title,
  began,
  last,
  entries: [request, reply],
  lastAnswer: { at: last, text: reply.text },
};
let mod: any, folder: string;
beforeEach(async () => {
  mod = await load("talk-file");
  folder = join(temp(), "archive");
});
const keep = (extra = {}) => mod.keepTalk(folder, { ...talk, ...extra });
const file = (name: string) => join(folder, "2026-12-22", "00.30 - " + name + ".md");

it("26. the full last answer leads and both speakers retain local timestamps", () => {
  expect(mod.talkMarkdown(talk).trimEnd()).toBe(
    "# Kış denemesi\n\n" +
      '<!-- dxb-talk {"id":"' +
      a +
      '","title":"Kış denemesi","began":"' +
      began +
      '","last":"' +
      last +
      '"} -->\n\n' +
      "## Son cevap — 22 Aralık 2026 00:41\n\nFirst line\nLast line\n\n" +
      "## Konuşma\n\n### Siz — 22 Aralık 2026 00:30\n\nİlk satır\n\nİkinci **satır** 🟢\n\n" +
      "### Mühendis — 22 Aralık 2026 00:41\n\n(Bu cevap yukarıda, en başta duruyor.)",
  );
});
it("26. a combined answer has one pointer per part, earlier answers stay in place", () => {
  const md = mod.talkMarkdown({
    ...talk,
    entries: [
      { who: "opening", at: began, text: "Introduction" },
      { ...reply, at: began, text: "Old answer" },
      request,
      { ...reply, part: "note", text: "Checking" },
      reply,
      { ...reply, text: "Second part" },
    ],
    lastAnswer: { at: last, text: "First line\nLast line\n\nSecond part" },
  });
  expect(md.slice(md.indexOf("## Son cevap")).trimEnd()).toBe(
    "## Son cevap — 22 Aralık 2026 00:41\n\nFirst line\nLast line\n\nSecond part\n\n" +
      "## Konuşma\n\n### Açılış yazısı — 22 Aralık 2026 00:30\n\nIntroduction\n\n" +
      "### Mühendis — 22 Aralık 2026 00:30\n\nOld answer\n\n" +
      "### Siz — 22 Aralık 2026 00:30\n\nİlk satır\n\nİkinci **satır** 🟢\n\n" +
      "### Mühendis, çalışırken — 22 Aralık 2026 00:41\n\nChecking\n\n" +
      "### Mühendis — 22 Aralık 2026 00:41\n\n(Bu cevap yukarıda, en başta duruyor.)\n\n" +
      "### Mühendis — 22 Aralık 2026 00:41\n\n(Bu cevap yukarıda, en başta duruyor.)",
  );
});
it("26. unanswered talk includes the opening placeholder and every word", () => {
  const md = mod.talkMarkdown({ ...talk, entries: [request], last: began, lastAnswer: null });
  expect(md).toContain("## Son cevap\n\nHenüz cevap yok.\n\n## Konuşma");
  expect(md).toContain(request.text);
});
it("27. local day, time, forbidden characters, empty and long titles", () => {
  expect(keep({ title: ' ..A/B\\C:D*E?F"G<H>I|J\u0001K... ' }).path).toBe(file("A B C D E F G H I J K"));
  expect(keep({ title: "... / .." }).path).toBe(file("Adsız konuşma"));
  const prefix = "word ".repeat(22) + "sample";
  expect(keep({ title: prefix + " another" }).path).toBe(file(prefix));
});
it("28. collisions receive stable suffixes and a title change moves only that talk", () => {
  expect(keep().path).toBe(file(title));
  expect(keep({ id: b }).path).toBe(file("Kış denemesi (2)"));
  expect(keep({ id: c }).path).toBe(file("Kış denemesi (3)"));
  expect(keep({ id: b })).toEqual({ path: file("Kış denemesi (2)"), written: false });
  expect(keep({ id: b, title: "New" })).toEqual({ path: file("New"), written: true });
  expect(existsSync(file("Kış denemesi (2)"))).toBe(false);
  expect(read(file(title))).toContain(a);
  expect(read(file("Kış denemesi (3)"))).toContain(c);
  expect(read(file("New"))).toContain("# New");
});
it("29. private modes, unchanged bytes are untouched and changed bytes replace the inode", () => {
  const path = file(title);
  expect(keep()).toEqual({ path, written: true });
  expect(mode(folder)).toBe(0o700);
  expect(mode(dirname(path))).toBe(0o700);
  expect(mode(path)).toBe(0o600);
  utimesSync(path, 100, 100);
  const old = statSync(path);
  expect(keep()).toEqual({ path, written: false });
  expect(statSync(path)).toMatchObject({ ino: old.ino, mtimeMs: old.mtimeMs });
  const snapshot = join(temp(), "old");
  linkSync(path, snapshot);
  expect(keep({ entries: [{ ...request, text: "Changed" }, reply] })).toEqual({ path, written: true });
  expect(read(snapshot)).toContain(request.text);
  expect(read(path)).toContain("Changed");
  expect(mode(path)).toBe(0o600);
  expect(readdirSync(dirname(path))).toEqual(["00.30 - Kış denemesi.md"]);
});
it("30. no entries produce no file", () => {
  expect(keep({ entries: [], began: null, last: null, lastAnswer: null })).toEqual({
    path: null,
    written: false,
  });
  if (existsSync(folder)) expect(readdirSync(folder, { recursive: true })).toEqual([]);
});
it("31. archive metadata stands on its own even with a comment terminator in the title", () => {
  expect(mod.keptTalks(folder)).toEqual(new Map());
  const title = "Right --> here";
  const { path } = keep({ title });
  writeFileSync(file("Ignore"), "# Ignore\n");
  writeFileSync(join(dirname(path), "other.txt"), read(path).replace(a, b));
  expect(mod.keptTalks(folder)).toEqual(new Map([[a, { id: a, title, began, last, path }]]));
});

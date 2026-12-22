import { beforeEach, expect, it, vi } from "vitest";
import fs, { appendFileSync, renameSync, unlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import {
  a,
  b,
  c,
  answer,
  block,
  first,
  last,
  lines,
  load,
  mode,
  read,
  sessionFile,
  temp,
  user,
} from "./support/fixtures";

let mod: any, dir: string, path: string, talk: any;
beforeEach(async () => {
  mod = await load("talks");
  dir = temp();
  path = sessionFile(dir);
  talk = new mod.Talk(path);
});
async function feed(...rows: unknown[]) {
  appendFileSync(path, lines(...rows));
  return talk.catchUp();
}
const ceo = (text: string) => ({ at: first, who: "ceo", text });
const custom = (customTitle: string) => ({ type: "custom-title", customTitle });
const queued = (prompt: unknown) => ({
  type: "attachment",
  timestamp: first,
  attachment: { type: "queued_command", commandMode: "prompt", prompt, origin: { kind: "human" } },
});

it("15. only genuine user and prompt rows count, images follow the words", async () => {
  await feed(
    ...["isMeta", "isSidechain", "isCompactSummary", "isApiErrorMessage"].map((k) =>
      user("Ignore", { [k]: true }),
    ),
    ...["system", "api-request-blob", "other"].map((type) => user("Ignore", { type })),
    ...["task-notification", "peer"].map((kind) =>
      user("Ignore", { origin: { kind }, promptSource: "typed" }),
    ),
    ...["<command-name>test", "<local-command-stdout>text", "[Request interrupted by user]", ""].map((t) =>
      user(t),
    ),
    user([{ type: "tool_result", content: "Ignore" }]),
    user("Ignore", { origin: undefined }),
    {
      ...answer("Ignore"),
      message: {
        content: [
          { type: "thinking", thinking: "Ignore" },
          { type: "tool_use", name: "Ignore" },
        ],
      },
    },
    { ...answer("Ignore"), isApiErrorMessage: true },
    {
      type: "attachment",
      timestamp: first,
      attachment: { ...queued("Ignore").attachment, commandMode: "other" },
    },
    user([{ type: "image" }, block("Hello"), { type: "image" }]),
    user("Typed", { origin: undefined, promptSource: "typed" }),
    user([block("Queued")], { origin: undefined, promptSource: "queued" }),
    queued("Later"),
    queued([block("Again")]),
  );
  expect(talk.entries).toEqual([
    ceo("Hello\n(resim)\n(resim)"),
    ceo("Typed"),
    ceo("Queued"),
    ceo("Later"),
    ceo("Again"),
  ]);
});
it("16. reminders disappear without losing adjacent words or exposing an empty entry", async () => {
  const reminder = "<system-reminder>quiet\ntext</system-reminder>";
  await feed(user(reminder), user("One" + reminder + " two" + reminder + " three"), answer(reminder + "Yes"));
  expect(talk.entries).toEqual([
    ceo("One two three"),
    { who: "engineer", part: "answer", text: "Yes", at: last },
  ]);
});
it("17. partial UTF-8 lines wait, duplicate UUIDs and malformed JSON do not count twice", async () => {
  const row = user("İş 🟢", { uuid: b });
  const data = Buffer.from(lines(row));
  const split = data.indexOf(Buffer.from("🟢")) + 1;
  writeFileSync(path, data.subarray(0, split));
  await talk.catchUp();
  expect(talk).toMatchObject({
    id: a,
    entries: [],
    began: null,
    last: null,
    lastAnswer: null,
    hisLast: null,
  });
  appendFileSync(path, data.subarray(split, -1));
  await talk.catchUp();
  expect(talk.entries).toEqual([]);
  appendFileSync(path, "\n");
  expect(await talk.catchUp()).toBe(true);
  expect(talk.bytesRead).toBe(data.length);
  appendFileSync(path, "not JSON\n");
  await feed(row, answer("Complete"));
  expect(talk.entries).toEqual([
    ceo("İş 🟢"),
    { who: "engineer", part: "answer", text: "Complete", at: last },
  ]);
  expect(talk).toMatchObject({ began: first, last });
  const bytes = fs.statSync(path).size;
  expect(talk.bytesRead).toBe(bytes);
  expect(await talk.catchUp()).toBe(false);
  expect(talk.bytesRead).toBe(bytes);
  unlinkSync(path);
  expect(await talk.catchUp()).toBe(false);
  expect(talk.lastAnswer).toEqual({ at: last, text: "Complete" });
});
it("17. truncation and inode replacement reset all derived fields and seen UUIDs", async () => {
  await feed(user("A longer entry", { uuid: b }), answer("Obsolete"), custom("Old"));
  writeFileSync(path, lines(user("New", { uuid: b })));
  expect(await talk.catchUp()).toBe(true);
  expect(talk).toMatchObject({ title: "New", entries: [ceo("New")], lastAnswer: null });
  const fresh = join(dir, "replacement");
  writeFileSync(fresh, lines(user("Two", { uuid: b })));
  renameSync(fresh, path);
  expect(await talk.catchUp()).toBe(true);
  expect(talk.entries).toEqual([ceo("Two")]);
});
it("18. answer blocks, shared message IDs and stop feedback retain the full answer", async () => {
  const start = { ...answer("First"), timestamp: first };
  start.message.content.push(block("Second"));
  await feed(
    start,
    answer("Third"),
    user("Stop hook feedback: continue", { isMeta: true }),
    answer("Fourth", "msg-next", "stop_sequence"),
  );
  expect(talk.lastAnswer).toEqual({ text: "First\n\nSecond\n\nThird\n\nFourth", at: last });
  await feed(answer("Working", "msg-work", "tool_use"));
  expect(talk.entries.at(-1)).toEqual({ part: "note", who: "engineer", text: "Working", at: last });
  expect(talk.lastAnswer.text).toBe("First\n\nSecond\n\nThird\n\nFourth");
});
it.each([user("Next"), user("Other", { origin: { kind: "peer" } }), answer("Note", "other", "tool_use")])(
  "18. a user, other origin or working note separates answers (%#)",
  async (separator) => {
    await feed(answer("Old"), separator, answer("New", "next"));
    expect(talk.lastAnswer).toEqual({ text: "New", at: last });
  },
);
it("19. a handover has no CEO byline and a short last sentence retains its predecessor", async () => {
  await feed(user('Begin Skill("sample") here'));
  expect(talk.entries).toEqual([{ who: "opening", at: first, text: 'Begin Skill("sample") here' }]);
  expect(talk.hisLast).toBeNull();
  await feed(user("Skip this. Skill(sample) is a real question. Ready?", { timestamp: last }));
  expect(talk.hisLast).toEqual({ at: last, text: "Skill(sample) is a real question. Ready?" });
  const sentence =
    "Keep the whole last sentence even when it contains many words and ends beyond sixty characters.";
  await feed(user("First. " + sentence));
  expect(talk.hisLast).toEqual({ at: first, text: sentence });
});
it("19. a late Skill reference is human text, and 25 characters stand alone", async () => {
  const long = "Example ".repeat(40) + "Skill(example)";
  await feed(user(long));
  expect(talk.entries).toEqual([ceo(long)]);
  await feed(user("Earlier. This sentence is precise."));
  expect(talk.hisLast).toEqual({ at: first, text: "This sentence is precise." });
});

it("20. last title at the highest priority wins, with a whole-word fallback", async () => {
  await feed(user("Skill(example)"));
  expect(talk.title).toBe("Adsız konuşma");
  await feed(user("one two three four five six seven eight nine ten eleven twelve"));
  expect(talk.title).toBe("one two three four five six seven eight nine ten eleven");
  const ai = (aiTitle: string) => ({ type: "ai-title", aiTitle });
  const agent = (agentName: string) => ({ type: "agent-name", agentName });
  await feed(ai("Past"), ai("Suggested"));
  expect(talk.title).toBe("Suggested");
  await feed(agent("Past"), agent("Agent"), ai("Later"));
  expect(talk.title).toBe("Agent");
  await feed(custom("Past"), custom("Chosen"), agent("Later"));
  expect(talk.title).toBe("Chosen");
});
it("21. a shelf excludes SDK helpers and non-session filenames and honors selected ids", async () => {
  await feed(user("Helper", { entrypoint: "sdk-example" }));
  expect(talk.helper).toBe(true);
  writeFileSync(sessionFile(dir, b), lines(user("Human", { entrypoint: "cli" })));
  writeFileSync(sessionFile(dir, c), lines(user("Second")));
  writeFileSync(sessionFile(dir, "other"), lines(user("Other")));
  const shelf = new mod.TalkShelf({ sessionsDir: dir });
  await shelf.look([b]);
  expect([...shelf.talks.keys()]).toEqual([b]);
  await shelf.look();
  expect([...shelf.talks.keys()].sort()).toEqual([b, c]);
  expect(shelf.talks.get(b).helper).toBe(false);
});

const body = "Sample0x".repeat(5);
const hash = "abcdef0123456789".repeat(2) + "abcdef01";
it("22. token families, private blocks and bearer values disappear, ordinary identifiers remain", () => {
  const pem = "-----" + "BEGIN RSA PRIVATE KEY-----\n" + body + "\n-----" + "END RSA PRIVATE KEY-----";
  const jwt = ["ey" + "J" + body, body, body].join(".");
  for (const sample of [
    pem,
    jwt,
    ...[
      "sk-",
      "ghp_",
      "gho_",
      "ghs_",
      "github_pat_",
      "glpat-",
      "hf_",
      "xoxb-",
      "xoxp-",
      "sk_live_",
      "rk_live_",
      "tskey-",
    ].map((prefix) => prefix + body),
    "AK" + "IA" + "A1".repeat(8),
    "AI" + "za" + "a1".repeat(17) + "B",
  ]) {
    expect(mod.maskSecrets("Before " + sample + " after")).toBe("Before [gizli] after");
  }
  expect(mod.maskSecrets("Bearer " + body)).toContain("[gizli]");
  expect(mod.maskSecrets("Bearer " + body)).not.toContain(body);
  const plain = "token sayısı sk- work/notes.md " + a + " " + hash;
  expect(mod.maskSecrets(plain)).toBe(plain);
});
it("22. assignment values and URL passwords alone are masked, including in titles and answers", async () => {
  for (const key of ["password", "passwd", "SECRET", "token", "API_KEY", "DB_PASSWORD"]) {
    for (const sep of [":", "="]) {
      const prefix = key + sep;
      expect(mod.maskSecrets(prefix + "abcdefg")).toBe(prefix + "abcdefg");
      expect(mod.maskSecrets(prefix + "abcd" + "1234 next")).toBe(prefix + "[gizli] next");
    }
  }
  expect(mod.maskSecrets("https://reader:" + body + "@example.invalid/a")).toBe(
    "https://reader:[gizli]@example.invalid/a",
  );
  const value = "sk-" + body;
  await feed(custom(value), user(value), answer(value));
  expect(talk.title).toBe("[gizli]");
  expect(talk.hisLast.text).toBe("[gizli]");
  expect(talk.lastAnswer.text).toBe("[gizli]");
  expect(talk.entries.map((e: any) => e.text)).toEqual(["[gizli]", "[gizli]"]);
});
it("23. unchanged files stay unopened and only appended bytes are consumed on change", async () => {
  await feed(user("First"));
  const shelf = new mod.TalkShelf({ sessionsDir: dir });
  expect((await shelf.look()).map((t: any) => t.id)).toEqual([a]);
  const current = shelf.talks.get(a);
  const count = current.bytesRead;
  const opens = [
    vi.spyOn(fs, "openSync"),
    vi.spyOn(fs, "open"),
    vi.spyOn(fs.promises, "open"),
    vi.spyOn(fs, "readFileSync"),
    vi.spyOn(fs, "readFile"),
    vi.spyOn(fs.promises, "readFile"),
    vi.spyOn(fs, "createReadStream"),
  ];
  try {
    expect(await shelf.look()).toEqual([]);
    for (const spy of opens) expect(spy.mock.calls.some((args) => args[0] === path)).toBe(false);
    expect(current.bytesRead).toBe(count);
  } finally {
    vi.restoreAllMocks();
  }
  const extra = lines(answer("Next"));
  appendFileSync(path, extra);
  expect((await shelf.look()).map((t: any) => t.id)).toEqual([a]);
  expect(shelf.talks.get(a).bytesRead).toBe(count + Buffer.byteLength(extra));
});

it("23. equal-size inode replacements show up in the shelf", async () => {
  await feed(user("One"));
  const shelf = new mod.TalkShelf({ sessionsDir: dir });
  await shelf.look();
  const other = join(dir, "fresh");
  writeFileSync(other, lines(user("Six")));
  renameSync(other, path);
  expect((await shelf.look()).map((t: any) => t.id)).toEqual([a]);
  expect(shelf.talks.get(a).hisLast.text).toBe("Six");
});

const word = "Zorb" + "lat77";
const hidden = (folder: string) => join(folder, "hidden.json");
it("53. dictated examples preserve punctuation around the masked word and the rest of the sentence", async () => {
  const rows = [
    word + ". Bu şifreyi ona ver",
    'şifre sorarsa gir "' + word + '."',
    "parolam " + word.toLowerCase(),
  ];
  expect(mod.spokenSecrets(rows[0])).toEqual([word + "."]);
  expect(mod.spokenSecrets(rows[1])).toEqual([word + "."]);
  expect(mod.spokenSecrets(rows[2])).toEqual([word.toLowerCase()]);
  await feed(...rows.map((text) => user(text)));
  const shelf = new mod.TalkShelf({ sessionsDir: dir });
  await shelf.look();
  expect(shelf.talks.get(a).entries.map((e: any) => e.text)).toEqual([
    "[gizli] Bu şifreyi ona ver",
    'şifre sorarsa gir "[gizli]"',
    "parolam [gizli]",
  ]);
});
it("53. keyword variants, order, deduplication, distance and word length", () => {
  const other = "Field" + "62";
  for (const key of ["ŞİFREM", "sifreyi", "parola", "PASSWORD", "Passwort", "PIN"]) {
    expect(mod.spokenSecrets(key + " (" + word + "), " + other + "? " + word)).toEqual([word, other]);
  }
  const max = "q".repeat(63) + "8";
  expect(mod.spokenSecrets("password " + max)).toEqual([max]);
  expect(mod.spokenSecrets("password " + max + "r tiny1 plainwords 12345678")).toEqual([]);
  expect(mod.spokenSecrets("pin " + " ".repeat(125) + word)).toEqual([]);
  expect(mod.spokenSecrets(word + "! pin")).toEqual([word + "!"]);
});
it.each([true, false])(
  "54. both reading orders redact all views and survive a restart (secret first %s)",
  async (secretFirst) => {
    const hiddenPath = hidden(temp());
    const shelf = new mod.TalkShelf({ sessionsDir: dir, hiddenPath });
    writeFileSync(path, lines(user("parolam " + word + ".")));
    writeFileSync(
      sessionFile(dir, b),
      lines(custom("Title " + word), user("Use " + word), answer("Saw " + word + ".")),
    );
    await shelf.look([secretFirst ? a : b]);
    const changed = await shelf.look([secretFirst ? b : a]);
    expect(changed.map((t: any) => t.id)).toContain(b);
    for (const view of [shelf, new mod.TalkShelf({ sessionsDir: dir, hiddenPath })]) {
      if (view !== shelf) await view.look([b]);
      const item = view.talks.get(b);
      expect(item.title).toBe("Title [gizli]");
      expect(item.hisLast.text).toBe("Use [gizli]");
      expect(item.lastAnswer.text).toBe("Saw [gizli]");
      expect(item.entries.map((e: any) => e.text)).toEqual(["Use [gizli]", "Saw [gizli]"]);
    }
  },
);
it("54. memory-only shelf updates a previously unrelated talk", async () => {
  const shelf = new mod.TalkShelf({ sessionsDir: dir });
  await feed(answer(word + "!"));
  await shelf.look();
  expect(shelf.talks.get(a).lastAnswer.text).toBe(word + "!");
  writeFileSync(sessionFile(dir, b), lines(user("password " + word)));
  const changed = await shelf.look();
  expect(changed.map((t: any) => t.id).sort()).toEqual([a, b]);
  expect(shelf.talks.get(a).lastAnswer.text).toBe("[gizli]");
  expect(fs.readdirSync(dir).sort()).toEqual([a + ".jsonl", b + ".jsonl"]);
});
it("55. ordinary references near the keyword survive unchanged", async () => {
  const terms = [
    "22.12.2026",
    "00:41",
    "v2.1.354",
    "Opus 5.6",
    "B85",
    "gpt-6.3-astra",
    "claude-5.6",
    "work/jobs/20261222-x/a.md",
    "rapor2.pdf",
    a,
    hash,
    "contact2@example.invalid",
  ];
  for (const term of terms) expect(mod.spokenSecrets("şifre " + term)).toEqual([]);
  await feed(...terms.map((t) => user("şifre " + t)));
  const shelf = new mod.TalkShelf({ sessionsDir: dir });
  await shelf.look();
  expect(shelf.talks.get(a).entries.map((e: any) => e.text)).toEqual(terms.map((t) => "şifre " + t));
});
it("56. private storage changes with salt, never records a word, recognizable fragment or length", async () => {
  const secret = "Silver" + "Wind" + "Ridge" + "42";
  const stores: string[] = [];
  for (const value of [secret, secret, "Blue" + "42"]) {
    writeFileSync(path, lines(user("parola " + value)));
    const hiddenPath = hidden(temp());
    await new mod.TalkShelf({ sessionsDir: dir, hiddenPath }).look();
    expect(mode(hiddenPath)).toBe(0o600);
    const raw = read(hiddenPath);
    expect(raw.toLowerCase()).not.toMatch(/silver|windridge|ridge42|blue42|"(?:len|length|size)"\s*:/);
    stores.push(raw);
  }
  expect(stores[0]).not.toBe(stores[1]);
  // Check for a separate plaintext length, independent of the hash encoding.
  expect(stores[0]).not.toMatch(/(?:^|[:,\[\s])17(?=[,}\]\s]|$)/);
  expect(stores[2]).not.toMatch(/(?:^|[:,\[\s])6(?=[,}\]\s]|$)/);
});

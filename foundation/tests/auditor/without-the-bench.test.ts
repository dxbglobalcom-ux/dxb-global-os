import { randomBytes } from "node:crypto";
import { chmodSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { inspect } from "node:util";
import { afterAll, describe, expect, it } from "vitest";
import { repositoryRoot } from "../bench/fixtures/real-bench.ts";
import { REAL_ROOT } from "../roles/fixtures/the-run.ts";
import { MINTED_FORM, theExport } from "./fixtures/the-auditor.ts";
import { AUDITOR, FUNCTIONS, RELATIONS, SCHEMAS, THE_CHAINS_POLICIES, THE_ENUM, THE_PARTITION, THE_VIEWS_DEFINITION } from "./fixtures/the-lists.ts";

// Piece 13c's SPEC §7, what is true without the bench: the proof's written-out lists are the chain's committed text's;
// nothing of the chain names the auditor (§7.1); and the package's one function that answers the auditor's address
// reads its file by the logins' file's rules (§7.3) — red, saying the export is missing, until it stands.

const scratch = mkdtempSync(join(tmpdir(), "dxb-foundation-auditor-"));
afterAll(() => rmSync(scratch, { recursive: true, force: true }));

const THE_CHAINS_TEXT = join(repositoryRoot, "foundation/tests/snapshot/expected/real.snapshot.txt");

/** The committed text's lines of one kind, the kind's word taken off. */
const linesOf = (kind: string): string[] =>
  readFileSync(THE_CHAINS_TEXT, "utf8")
    .split("\n")
    .filter((line) => line.startsWith(`${kind} `))
    .map((line) => line.slice(kind.length + 1));

describe("§7.4 the written-out lists are the chain's committed expected text's (real.snapshot.txt)", () => {
  it("the seventy-nine relations, their kinds and owners, are the text's relation lines; the one partition its partition-of line", () => {
    const relations = linesOf("relation").map((line) => line.split(" ").filter((_, at) => [0, 2, 4].includes(at)).join(" "));
    expect(relations).toEqual(RELATIONS.map((relation) => `${relation.name} ${relation.kind} ${relation.owner}`).sort());
    expect(linesOf("partition-of")).toEqual([`${THE_PARTITION.name} ${THE_PARTITION.of} DEFAULT`]);
  });

  it("the sixty-seven functions are the text's function lines, each os_owner's; the three schemas and their owners its schema lines", () => {
    // A type can contain spaces (job_open takes two timestamp with time zone arguments).
    const definitions = linesOf("function").map((line) => /^(.+?\)) kind f owner (\S+) language .+$/.exec(line)?.slice(1).join(" "));
    expect(definitions).toEqual(FUNCTIONS.map((routine) => `${routine.name}(${routine.args.join(",")}) os_owner`).sort());
    expect(linesOf("schema")).toEqual(SCHEMAS.map((schema) => `${schema.name} owner ${schema.owner}`));
  });

  it("the one enum and its six labels are the text's type and enum-label lines", () => {
    expect(linesOf("type")).toEqual([`${THE_ENUM.name} kind e owner os_owner`]);
    expect(linesOf("enum-label")).toEqual(THE_ENUM.labels.map((label, at) => `${THE_ENUM.name} ${at + 1} '${label}'`));
  });

  it("the chain's three policies are the text's policy, policy-using and policy-check lines; the view's definition its view lines", () => {
    const said = new Map<string, { command: string; using: string; check: string }>();
    for (const line of linesOf("policy")) {
      const [, name, , command] = line.split(" ");
      said.set(String(name), { command: String(command), using: "-", check: "-" });
    }
    for (const [kind, part] of [["policy-using", "using"], ["policy-check", "check"]] as const) {
      for (const line of linesOf(kind)) {
        const [, name] = line.split(" ");
        const expression = line.split(" ").slice(2).join(" ");
        const policy = said.get(String(name));
        if (policy !== undefined) policy[part] = expression;
      }
    }
    expect([...said].map(([name, policy]) => `${name} on realtime.messages ${policy.command}: using ${policy.using} check ${policy.check}`).sort()).toEqual(THE_CHAINS_POLICIES);
    expect(linesOf("view").map((line) => line.replace(/^os\.realtime_messages \d{5}\|/, "")).join("\n")).toBe(THE_VIEWS_DEFINITION);
  });
});

/** Every regular file under `directory`, as a path from it, a `node_modules` passed over. */
function everyFileUnder(directory: string): string[] {
  const found: string[] = [];
  const walk = (at: string): void => {
    for (const entry of readdirSync(at, { withFileTypes: true })) {
      if (entry.name === "node_modules") continue;
      const path = join(at, entry.name);
      if (entry.isDirectory()) walk(path);
      else if (entry.isFile()) found.push(path);
    }
  };
  walk(directory);
  return found.sort();
}

const naming = (files: readonly string[]): string[] => files.filter((file) => readFileSync(file, "utf8").includes(AUDITOR));

describe("§7.1 a login of the bench's, never of the chain's: nothing of the chain names it", () => {
  it("no file under the chain's db/ names dxb_bench_auditor — every file read, its first schema file among them", () => {
    const files = everyFileUnder(REAL_ROOT);
    expect(files.map((file) => file.slice(REAL_ROOT.length))).toEqual(expect.arrayContaining(["schema/0001-roles.sql", "schema/0002-os.sql"]));
    expect(naming(files)).toEqual([]);
  });

  it("the chain's commands never make it: no file of the chain's code, foundation/chain/src, names dxb_bench_auditor — every file read, its command among them", () => {
    const code = join(repositoryRoot, "foundation/chain/src/");
    const files = everyFileUnder(code);
    expect(files.map((file) => file.slice(code.length))).toContain("cli.ts");
    expect(naming(files)).toEqual([]);
  });

  it("it stands in none of the chain's expected texts: no file under foundation/tests/*/expected/ names dxb_bench_auditor — every one read, real.snapshot.txt among them", () => {
    const tests = join(repositoryRoot, "foundation/tests/");
    const texts = readdirSync(tests, { withFileTypes: true })
      .filter((entry) => entry.isDirectory() && entry.name !== "node_modules")
      .flatMap((entry) => {
        const expected = join(tests, entry.name, "expected");
        try {
          return everyFileUnder(expected);
        } catch {
          return [];
        }
      });
    expect(texts.map((file) => file.slice(tests.length))).toEqual(expect.arrayContaining(["snapshot/expected/real.snapshot.txt", "separation/expected/real.separation.txt", "outside/expected/real.outside.txt"]));
    expect(naming(texts)).toEqual([]);
  });
});

describe("§7.3 auditorConnectionString reads the auditor's file, by the logins' file's rules", () => {
  const PASSWORD = randomBytes(32).toString("base64url");
  const SYSID = "7711370004733567015";
  const wellFormed = (file: Record<string, unknown> = {}): string => JSON.stringify({ sysid: SYSID, role: AUDITOR, password: PASSWORD, ...file });

  /** A file of the case's own, holding this text, of this mode. */
  function fileHolding(name: string, text: string, mode = 0o600): string {
    const path = join(scratch, name);
    writeFileSync(path, text, { mode });
    chmodSync(path, mode);
    return path;
  }

  it("a file of mode 600 holding { sysid, role, password } gives the bench's address — 127.0.0.1, port 54522, database postgres — with the user dxb_bench_auditor and the file's password, and nothing beside", () => {
    expect(MINTED_FORM.test(PASSWORD)).toBe(true);
    const address = new URL(theExport()(fileHolding("whole.json", wellFormed())));
    // Spelled, not computed: the bench's constants, read once.
    expect(`${address.protocol}//${address.host}${address.pathname} ${decodeURIComponent(address.username)}`).toBe(`postgresql://127.0.0.1:54522/postgres ${AUDITOR}`);
    expect(decodeURIComponent(address.password) === PASSWORD, "the address's password is the file's").toBe(true);
    expect(`${address.search}${address.hash}`).toBe("");
  });

  // 43 characters, as a minted one, but not of its alphabet: an address would read `%41` as `A`.
  const ANOTHER_FORM = `a%41${PASSWORD.slice(0, 39)}`;

  const NOT_STANDING: [string, () => string][] = [
    ["missing", () => join(scratch, "no-such-file.json")],
    ["not JSON", () => fileHolding("not-json.json", `password=${PASSWORD}\n`)],
    ["a JSON array", () => fileHolding("array.json", JSON.stringify([SYSID, AUDITOR, PASSWORD]))],
    ["without its password", () => fileHolding("no-password.json", JSON.stringify({ sysid: SYSID, role: AUDITOR }))],
    ["without its role", () => fileHolding("no-role.json", JSON.stringify({ sysid: SYSID, password: PASSWORD }))],
    ["without its sysid", () => fileHolding("no-sysid.json", JSON.stringify({ role: AUDITOR, password: PASSWORD }))],
    ["with a key beside the three", () => fileHolding("a-fourth-key.json", wellFormed({ logins: {} }))],
    ["naming another role (os_reader)", () => fileHolding("another-role.json", wellFormed({ role: "os_reader" }))],
    ["whose sysid is no cluster identifier", () => fileHolding("not-a-sysid.json", wellFormed({ sysid: "the-bench" }))],
    ["whose sysid is a number, not a text", () => fileHolding("a-number.json", wellFormed({ sysid: 42 }))],
    ["whose password is not a text", () => fileHolding("password-a-number.json", wellFormed({ password: 42 }))],
    ["whose password is empty", () => fileHolding("password-empty.json", wellFormed({ password: "" }))],
    ["whose password is of another form — 43 characters, %41 among them", () => fileHolding("another-form.json", wellFormed({ password: ANOTHER_FORM }))],
    ["whose password is 42 characters of the minted alphabet", () => fileHolding("short.json", wellFormed({ password: PASSWORD.slice(0, 42) }))],
    ["of mode 644", () => fileHolding("mode-644.json", wellFormed(), 0o644)],
    ["of mode 640", () => fileHolding("mode-640.json", wellFormed(), 0o640)],
    [
      "that is a symbolic link to a well-formed file of mode 600",
      () => {
        const link = join(scratch, "link.json");
        symlinkSync(fileHolding("link-target.json", wellFormed()), link);
        return link;
      },
    ],
    [
      "that is a directory",
      () => {
        const directory = join(scratch, "a-directory.json");
        mkdirSync(directory);
        return directory;
      },
    ],
  ];

  it.each(NOT_STANDING)("a file %s does not stand: the call throws an Error whose message is AUDITOR_REFUSED no-secret, and nothing it throws — message, stack, cause or field — shows the file's password", (_what, made) => {
    expect([ANOTHER_FORM.length, MINTED_FORM.test(ANOTHER_FORM)]).toEqual([43, false]);
    const exported = theExport();
    const path = made();
    let thrown: unknown = "nothing was thrown";
    try {
      exported(path);
    } catch (refusal) {
      thrown = refusal;
    }
    // Said without the address an unrefused call answers: it holds a password.
    expect(thrown instanceof Error ? thrown.message : "no Error was thrown").toBe("AUDITOR_REFUSED no-secret");
    const shown = inspect(thrown, { depth: 8 });
    expect([PASSWORD, ANOTHER_FORM, PASSWORD.slice(0, 42)].filter((secret) => shown.includes(secret)).length, "parts of the file's password in what was thrown").toBe(0);
  });
});

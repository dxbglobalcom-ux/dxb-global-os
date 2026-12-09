import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { THE_ROOT } from "./fixtures/the-root.ts";

// Piece 17's SPEC §5 T1, the half that needs no instance: the five files of SPEC §4 as the chain's discipline reads
// them (foundation/contracts/the-chain.md §3) — read from the root, db/, and nothing started, nothing connected.

const SCHEMA_FILES = ["0010-who-is-dealt-with.sql", "0011-accounts.sql"] as const;
const VOCABULARIES = ["relationship_kinds", "platforms", "channel_kinds"] as const;

/** A schema file's name (the-chain.md §3), and a slug's form (the vocabularies' own checks). */
const A_SCHEMA_FILES_NAME = /^[0-9]{4}-[a-z0-9]+(-[a-z0-9]+)*\.sql$/;
const A_SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;

const textOf = (...path: string[]): string => readFileSync(join(THE_ROOT, ...path), "utf8");

/** A schema file's text with every `--` comment taken off: what the server runs. */
const codeOf = (name: string): string =>
  textOf("schema", name)
    .split("\n")
    .map((line) => line.replace(/--.*$/, ""))
    .join("\n");

/** A vocabulary's file, as JSON reads it. */
const fileOf = (table: string): unknown => JSON.parse(textOf("reference", `${table}.json`));

describe("piece 17 — the shape's five files, without the bench", () => {
  it("T1.10 each vocabulary's file is a JSON array of objects whose one key is slug, each slug a text of the slug form, sorted by code unit and none twice", () => {
    for (const table of VOCABULARIES) {
      const rows = fileOf(table);
      expect(Array.isArray(rows), table).toBe(true);
      const objects = rows as unknown[];
      expect(objects.length, table).toBeGreaterThan(0);
      for (const row of objects) {
        expect(typeof row === "object" && row !== null && !Array.isArray(row), `${table}: ${JSON.stringify(row)}`).toBe(true);
        expect(Object.keys(row as object), table).toEqual(["slug"]);
        const { slug } = row as { slug: unknown };
        expect(typeof slug === "string" && A_SLUG.test(slug), `${table}: ${JSON.stringify(slug)}`).toBe(true);
      }
      const slugs = objects.map((row) => (row as { slug: string }).slug);
      const sortedAndOnce = [...new Set(slugs)].sort((one, other) => (one < other ? -1 : one > other ? 1 : 0));
      expect(slugs, table).toEqual(sortedAndOnce);
    }
  });

  it("T1.10 the three rows the schema itself names are in their files: client in relationship_kinds.json, mail and web in platforms.json (SPEC §2 decision 13) — and the schema files name them: client as the subtype's constant, mail and web in the rule of capitals", () => {
    expect(fileOf("relationship_kinds")).toContainEqual({ slug: "client" });
    expect(fileOf("platforms")).toEqual(expect.arrayContaining([{ slug: "mail" }, { slug: "web" }]));
    expect(codeOf("0010-who-is-dealt-with.sql")).toContain("kind <> 'client'");
    expect(codeOf("0011-accounts.sql")).toContain("platform not in ('mail', 'web')");
  });

  it("the schema files on the disk numbered after 0009 — every entry of schema/ whose name opens with a number above 9 — are each named by the chain's rule, and 0010-who-is-dealt-with.sql and 0011-accounts.sql are among them: the two that follow 0009-his-sign-in.sql", () => {
    const listed = readdirSync(join(THE_ROOT, "schema")).sort();
    const afterTheNinth = listed.filter((name) => Number(/^[0-9]+/.exec(name)?.[0] ?? "0") > 9);
    expect(afterTheNinth.length, listed.join(" ")).toBeGreaterThanOrEqual(SCHEMA_FILES.length);
    for (const name of afterTheNinth) expect(A_SCHEMA_FILES_NAME.test(name), name).toBe(true);
    expect(afterTheNinth, listed.join(" ")).toEqual(expect.arrayContaining([...SCHEMA_FILES]));
    const ninth = listed.indexOf("0009-his-sign-in.sql");
    expect(ninth, listed.join(" ")).toBeGreaterThanOrEqual(0);
    expect(listed.slice(ninth + 1, ninth + 3)).toEqual([...SCHEMA_FILES]);
  });

  it("each schema file, after its comments, opens with `set local role os_owner;`, and names no grant and no revoke outside its comments: no role is granted anything on these tables (SPEC §2 decision 14)", () => {
    for (const name of SCHEMA_FILES) {
      const firstStatement = textOf("schema", name)
        .split("\n")
        .find((line) => line.trim() !== "" && !line.trimStart().startsWith("--"));
      expect(firstStatement, name).toBe("set local role os_owner;");
      expect(codeOf(name).match(/\b(grant|revoke)\b/gi), name).toBeNull();
    }
  });

  it("each vocabulary's file names a table one of the two schema files makes and marks a vocabulary — a comment that begins with the word vocabulary; and no reference of the two files says on delete or on update: every one is NO ACTION (the-chain.md §3)", () => {
    const code = SCHEMA_FILES.map(codeOf).join("\n");
    for (const table of VOCABULARIES) {
      expect(code, table).toContain(`create table os.${table} (`);
      expect(code, table).toMatch(new RegExp(`comment on table os\\.${table} is 'vocabulary[^a-z_]`));
    }
    expect(code.match(/\bon\s+(delete|update)\b/gi)).toBeNull();
  });
});

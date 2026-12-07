import { afterEach, describe, expect, it } from "vitest";
import { reportOf } from "@dxb-foundation/additions";
import { movesHistory, typeAndModeHistory } from "./fixtures/scenarios.ts";
import { WEB, WEB_HEADER, webText } from "./fixtures/the-office.ts";
import { commitAll, git, lines, remove, throwaways, write } from "./fixtures/throwaway.ts";

// SPEC §3–§5 on a throwaway repository (T2): what each changed path is, and where the report puts it.
// Every expected text is written out; the commit ids in it are read from the throwaway repository.

const made = throwaways();
afterEach(made.removeAll);

describe("the kinds of a change outside the office", () => {
  it("an added, a modified and a deleted path outside are each listed with its kind", () => {
    const repo = made.repository();
    write(repo, "README.md", "the fixture\n");
    write(repo, "engine/lanes.ts", "export const lanes = 1;\n");
    write(repo, "old/gone.ts", "export const gone = true;\n");
    write(repo, "offices/web/page.ts", "export const page = 1;\n");
    const base = commitAll(repo, "base");
    write(repo, "tools/new.ts", "export const added = true;\n");
    write(repo, "engine/lanes.ts", "export const lanes = 2;\n");
    remove(repo, "old/gone.ts");
    const change = commitAll(repo, "one of each kind");

    expect(webText(repo, `${base}..${change}`)).toBe(
      lines(
        WEB_HEADER,
        `range ${base}..${change} commits=1`,
        "inside folder=0 chain=0",
        "outside 3",
        `outside "engine/lanes.ts" modified@${change}`,
        `outside "old/gone.ts" deleted@${change}`,
        `outside "tools/new.ts" added@${change}`,
        "generated 0",
        "ADDITIONS_REPORTED outside=3 generated=0",
      ),
    );
  });

  it("the report itself holds the office, both full ids, the count and each entry with its sightings", () => {
    const repo = made.repository();
    write(repo, "README.md", "the fixture\n");
    const base = commitAll(repo, "base");
    write(repo, "README.md", "changed\n");
    write(repo, "offices/web/page.ts", "export const page = 1;\n");
    const change = commitAll(repo, "one outside, one inside");

    expect(reportOf(repo, WEB, `${base}..${change}`)).toEqual({
      office: { folder: "offices/web", subject: "web" },
      from: base,
      to: change,
      commits: 1,
      inside: { folder: 1, chain: [] },
      outside: [{ path: "README.md", seen: [{ commit: change, kind: "modified" }] }],
      generated: [],
    });
  });

  it("a range given by names reports the full ids its names resolved to", () => {
    const repo = made.repository();
    write(repo, "README.md", "one\n");
    const first = commitAll(repo, "first");
    write(repo, "README.md", "two\n");
    const second = commitAll(repo, "second");
    git(repo, "tag", "the-start", first);

    const report = reportOf(repo, WEB, "the-start..main");
    expect([report.from, report.to]).toEqual([first, second]);
    expect(webText(repo, `${first.slice(0, 12)}..main`).split("\n")[1]).toBe(`range ${first}..${second} commits=1`);
  });

  it("a type change and a mode-only change are each modified", () => {
    const repo = made.repository();
    const { base, change } = typeAndModeHistory(repo);

    expect(webText(repo, `${base}..${change}`)).toBe(
      lines(
        WEB_HEADER,
        `range ${base}..${change} commits=1`,
        "inside folder=0 chain=0",
        "outside 2",
        `outside "docs/pointer" modified@${change}`,
        `outside "tools/run.sh" modified@${change}`,
        "generated 0",
        "ADDITIONS_REPORTED outside=2 generated=0",
      ),
    );
  });
});

describe("what lies inside the office", () => {
  it("changes in the folder and in the subject's chain files are not listed: the folder's counted once per path, the chain's counted and named", () => {
    const repo = made.repository();
    write(repo, "README.md", "the fixture\n");
    const base = commitAll(repo, "base");
    write(repo, "offices/web/a.ts", "export const a = 1;\n");
    write(repo, "offices/web/b/c.ts", "export const c = 1;\n");
    write(repo, "db/schema/0010-web.sql", "-- web\n");
    write(repo, "db/functions/web_open.sql", "-- open\n");
    write(repo, "db/reference/web/prices.csv", "price\n");
    write(repo, "db/schema/0011-webx.sql", "-- another subject\n");
    const first = commitAll(repo, "the office and its chain");
    write(repo, "offices/web/a.ts", "export const a = 2;\n");
    remove(repo, "offices/web/b/c.ts");
    write(repo, "db/schema/0010-web.sql", "-- web, changed\n");
    const second = commitAll(repo, "the office and its chain again");

    expect(webText(repo, `${base}..${second}`)).toBe(
      lines(
        WEB_HEADER,
        `range ${base}..${second} commits=2`,
        "inside folder=2 chain=3",
        'chain "db/functions/web_open.sql"',
        'chain "db/reference/web/prices.csv"',
        'chain "db/schema/0010-web.sql"',
        "outside 1",
        `outside "db/schema/0011-webx.sql" added@${first}`,
        "generated 0",
        "ADDITIONS_REPORTED outside=1 generated=0",
      ),
    );
    expect(reportOf(repo, WEB, `${base}..${second}`).inside).toEqual({
      folder: 2,
      chain: ["db/functions/web_open.sql", "db/reference/web/prices.csv", "db/schema/0010-web.sql"],
    });
  });
});

describe("generated files", () => {
  it("are listed apart from the outside paths, each with its sightings", () => {
    const repo = made.repository();
    write(repo, "package.json", "{}\n");
    write(repo, "pnpm-lock.yaml", "lockfileVersion: 1\n");
    const base = commitAll(repo, "base");
    write(repo, "package.json", '{ "name": "x" }\n');
    write(repo, "pnpm-lock.yaml", "lockfileVersion: 2\n");
    write(repo, "foundation/locks/piece-1.json", "{}\n");
    const first = commitAll(repo, "a dependency and a lock");
    write(repo, "foundation/locks/piece-1.json", '{ "again": true }\n');
    const second = commitAll(repo, "locked again");

    expect(webText(repo, `${base}..${second}`)).toBe(
      lines(
        WEB_HEADER,
        `range ${base}..${second} commits=2`,
        "inside folder=0 chain=0",
        "outside 1",
        `outside "package.json" modified@${first}`,
        "generated 2",
        `generated "foundation/locks/piece-1.json" added@${first} modified@${second}`,
        `generated "pnpm-lock.yaml" modified@${first}`,
        "ADDITIONS_REPORTED outside=1 generated=2",
      ),
    );
  });
});

describe("moves, read without rename detection", () => {
  it("a move out shows its new path added, a move in its old path deleted, a move wholly outside both ends — content unchanged", () => {
    const repo = made.repository();
    const { base, moves } = movesHistory(repo);

    expect(webText(repo, `${base}..${moves}`)).toBe(
      lines(
        WEB_HEADER,
        `range ${base}..${moves} commits=1`,
        "inside folder=2 chain=0",
        "outside 4",
        `outside "lib/a/whole.ts" deleted@${moves}`,
        `outside "lib/b/whole.ts" added@${moves}`,
        `outside "shared/moved-out.ts" added@${moves}`,
        `outside "tools/moved-in.ts" deleted@${moves}`,
        "generated 0",
        "ADDITIONS_REPORTED outside=4 generated=0",
      ),
    );
  });
});

import { afterEach, describe, expect, it } from "vitest";
import { reportOf, textOf } from "@dxb-foundation/additions";
import type { Report } from "@dxb-foundation/additions";
import { movesHistory } from "./fixtures/scenarios.ts";
import { WEB, WEB_HEADER, webText } from "./fixtures/the-office.ts";
import { commitAll, lines, throwaways, write } from "./fixtures/throwaway.ts";

// SPEC §5's text (T2): every path written as a JSON string, every list sorted by code unit, the same
// call giving the same text. Expected texts are written out by hand, escapes included.

const made = throwaways();
afterEach(made.removeAll);

/** A repository whose `main` holds `README.md`, then one commit adding `paths`; answers both commits. */
function oneCommitAdding(paths: string[]): { repo: string; base: string; added: string } {
  const repo = made.repository();
  write(repo, "README.md", "the fixture\n");
  const base = commitAll(repo, "base");
  for (const path of paths) write(repo, path, "x\n");
  return { repo, base, added: commitAll(repo, "added") };
}

describe("a path is written as a JSON string", () => {
  it("a path with a space, a non-ASCII letter, a quote and a newline each stays on its own line", () => {
    const { repo, base, added } = oneCommitAdding(["notes/with space.md", "notes/çiçek.md", 'notes/say "hi".md', "notes/two\nlines.md"]);

    expect(webText(repo, `${base}..${added}`)).toBe(
      lines(
        WEB_HEADER,
        `range ${base}..${added} commits=1`,
        "inside folder=0 chain=0",
        "outside 4",
        `outside "notes/say \\"hi\\".md" added@${added}`,
        `outside "notes/two\\nlines.md" added@${added}`,
        `outside "notes/with space.md" added@${added}`,
        `outside "notes/çiçek.md" added@${added}`,
        "generated 0",
        "ADDITIONS_REPORTED outside=4 generated=0",
      ),
    );
    expect(reportOf(repo, WEB, `${base}..${added}`).outside.map((entry) => entry.path)).toEqual([
      'notes/say "hi".md',
      "notes/two\nlines.md",
      "notes/with space.md",
      "notes/çiçek.md",
    ]);
  });
});

describe("the sort is by code unit, never by locale", () => {
  it("an upper-case name comes before a lower-case one, in the chain, outside and generated lists alike", () => {
    const { repo, base, added } = oneCommitAdding([
      "beta.md",
      "Zeta.md",
      "alpha.md",
      "Beta.md",
      "db/reference/web/b.csv",
      "db/reference/web/B.csv",
      "db/reference/web/a.csv",
      "foundation/locks/b.json",
      "foundation/locks/B.json",
      "foundation/locks/a.json",
    ]);

    expect(webText(repo, `${base}..${added}`)).toBe(
      lines(
        WEB_HEADER,
        `range ${base}..${added} commits=1`,
        "inside folder=0 chain=3",
        'chain "db/reference/web/B.csv"',
        'chain "db/reference/web/a.csv"',
        'chain "db/reference/web/b.csv"',
        "outside 4",
        `outside "Beta.md" added@${added}`,
        `outside "Zeta.md" added@${added}`,
        `outside "alpha.md" added@${added}`,
        `outside "beta.md" added@${added}`,
        "generated 3",
        `generated "foundation/locks/B.json" added@${added}`,
        `generated "foundation/locks/a.json" added@${added}`,
        `generated "foundation/locks/b.json" added@${added}`,
        "ADDITIONS_REPORTED outside=4 generated=3",
      ),
    );
  });

  it("a letter outside the basic plane, two code units beginning 0xD83D, comes before U+FF5E — the order of code points and of git's bytes would differ", () => {
    const { repo, base, added } = oneCommitAdding(["notes/\u{FF5E}.md", "notes/\u{1F600}.md"]);

    expect(webText(repo, `${base}..${added}`)).toBe(
      lines(
        WEB_HEADER,
        `range ${base}..${added} commits=1`,
        "inside folder=0 chain=0",
        "outside 2",
        `outside "notes/\u{1F600}.md" added@${added}`,
        `outside "notes/\u{FF5E}.md" added@${added}`,
        "generated 0",
        "ADDITIONS_REPORTED outside=2 generated=0",
      ),
    );
  });
});

describe("the same call twice", () => {
  it("gives the same report and the same text", () => {
    const repo = made.repository();
    const { base } = movesHistory(repo);
    write(repo, "pnpm-lock.yaml", "lockfileVersion: 1\n");
    write(repo, "db/schema/0010-web.sql", "-- web\n");
    write(repo, "notes/with space.md", "x\n");
    commitAll(repo, "more of every place");

    const once = reportOf(repo, WEB, `${base}..main`);
    expect(reportOf(repo, WEB, `${base}..main`)).toEqual(once);
    expect(textOf(once)).toBe(textOf(reportOf(repo, WEB, `${base}..main`)));
    expect(webText(repo, `${base}..main`)).toBe(webText(repo, `${base}..main`));
  });
});

describe("the text of a report, by itself (pure)", () => {
  const one = "1".repeat(40);
  const two = "2".repeat(40);
  const three = "3".repeat(40);
  const four = "4".repeat(40);

  it("writes every line of SPEC §5 in its order and ends with one newline", () => {
    const report: Report = {
      office: { folder: "offices/web studio", subject: "web_studio" },
      from: one,
      to: two,
      commits: 2,
      inside: { folder: 3, chain: ["db/functions/web_studio_open.sql", "db/schema/0010-web_studio.sql"] },
      outside: [
        { path: 'a "b"', seen: [{ commit: three, kind: "added" }] },
        { path: "engine/lanes.ts", seen: [{ commit: three, kind: "added" }, { commit: four, kind: "modified" }] },
      ],
      generated: [{ path: "pnpm-lock.yaml", seen: [{ commit: four, kind: "deleted" }] }],
    };

    expect(textOf(report)).toBe(
      [
        'additions folder="offices/web studio" subject=web_studio',
        `range ${one}..${two} commits=2`,
        "inside folder=3 chain=2",
        'chain "db/functions/web_studio_open.sql"',
        'chain "db/schema/0010-web_studio.sql"',
        "outside 2",
        `outside "a \\"b\\"" added@${three}`,
        `outside "engine/lanes.ts" added@${three} modified@${four}`,
        "generated 1",
        `generated "pnpm-lock.yaml" deleted@${four}`,
        "ADDITIONS_REPORTED outside=2 generated=1",
        "",
      ].join("\n"),
    );
  });

  it("a report of nothing is six lines", () => {
    const report: Report = { office: WEB, from: one, to: one, commits: 0, inside: { folder: 0, chain: [] }, outside: [], generated: [] };
    expect(textOf(report)).toBe(
      `${WEB_HEADER}\nrange ${one}..${one} commits=0\ninside folder=0 chain=0\noutside 0\ngenerated 0\nADDITIONS_REPORTED outside=0 generated=0\n`,
    );
  });
});

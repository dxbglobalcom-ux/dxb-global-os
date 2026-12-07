import { afterEach, describe, expect, it } from "vitest";
import { WEB_HEADER } from "./fixtures/the-office.ts";
import { USAGE, command, commitAll, lines, shown, throwaways, write } from "./fixtures/throwaway.ts";

// SPEC §5's command and its table of exits (T3), run as a child process on a throwaway repository from
// a directory that is not it. Every expected stdout is written out.

const made = throwaways();
afterEach(made.removeAll);

/**
 * A repository whose second commit changes a path of every place: two outside, one in the folder, one of
 * the chain, one generated. Answers it and its two commits.
 */
function everyPlace(): { repo: string; base: string; change: string } {
  const repo = made.repository();
  write(repo, "README.md", "the fixture\n");
  write(repo, "offices/web/page.ts", "export const page = 1;\n");
  write(repo, "pnpm-lock.yaml", "lockfileVersion: 1\n");
  const base = commitAll(repo, "base");
  write(repo, "README.md", "changed\n");
  write(repo, "tools/new.ts", "export const added = true;\n");
  write(repo, "offices/web/page.ts", "export const page = 2;\n");
  write(repo, "pnpm-lock.yaml", "lockfileVersion: 2\n");
  write(repo, "db/schema/0010-web.sql", "-- web\n");
  return { repo, base, change: commitAll(repo, "every place") };
}

describe("exit 0 — the report was made, whatever it lists", () => {
  it("with outside paths present, stdout is the text and nothing else", async () => {
    const { repo, base, change } = everyPlace();
    const ran = await command(["--folder", "offices/web/", "--subject", "web", "--range", `${base}..main`, "--repo", repo], made.directory());

    expect(ran.stdout, shown(ran)).toBe(
      lines(
        WEB_HEADER,
        `range ${base}..${change} commits=1`,
        "inside folder=1 chain=1",
        'chain "db/schema/0010-web.sql"',
        "outside 2",
        `outside "README.md" modified@${change}`,
        `outside "tools/new.ts" added@${change}`,
        "generated 1",
        `generated "pnpm-lock.yaml" modified@${change}`,
        "ADDITIONS_REPORTED outside=2 generated=1",
      ),
    );
    expect(ran.code).toBe(0);
  });

  it("with nothing to list, the last line counts zero and the exit is 0", async () => {
    const { repo, change } = everyPlace();
    const ran = await command(["--folder", "offices/web", "--subject", "web", "--range", `${change}..${change}`, "--repo", repo], made.directory());

    expect(ran.lines.at(-1), shown(ran)).toBe("ADDITIONS_REPORTED outside=0 generated=0");
    expect(ran.code).toBe(0);
  });
});

describe("exit 1 — refused", () => {
  it.each([
    ["a folder with a leading slash", "--folder", "/offices/web"],
    ["a folder with a double-dot segment", "--folder", "offices/../web"],
    ["a subject in upper case", "--subject", "Web"],
    ["a range of three dots", "--range", "main...main"],
    ["a range of one revision", "--range", "main"],
    ["a range with a missing side", "--range", "..main"],
    ["a revision that names no commit", "--range", "nosuch..main"],
  ])("%s", async (_what, option, value) => {
    const { repo } = everyPlace();
    const words: Record<string, string> = { "--folder": "offices/web", "--subject": "web", "--range": "main~1..main", "--repo": repo, [option]: value };
    const ran = await command(Object.entries(words).flat(), made.directory());

    expect(ran.lines.at(-1) ?? "(nothing on stdout)", shown(ran)).toMatch(/^ADDITIONS_REFUSED \S/);
    expect(ran.stdout).not.toContain("ADDITIONS_REPORTED");
    expect(ran.code).toBe(1);
  });

  it("a --repo that is not a git repository", async () => {
    const notARepository = made.directory();
    const ran = await command(["--folder", "offices/web", "--subject", "web", "--range", "main~1..main", "--repo", notARepository], made.directory());

    expect(ran.lines.at(-1) ?? "(nothing on stdout)", shown(ran)).toMatch(/^ADDITIONS_REFUSED \S/);
    expect(ran.code).toBe(1);
  });
});

describe("exit 2 — the words are not the usage line's", () => {
  // REPO stands for the throwaway repository: every case that can name it does, so no fault is read
  // against the repository the command's own file lies in.
  it.each([
    ["no word at all", []],
    ["an option twice", ["--folder", "offices/web", "--folder", "offices/web", "--subject", "web", "--range", "main~1..main", "--repo", "REPO"]],
    ["--repo twice", ["--folder", "offices/web", "--subject", "web", "--range", "main~1..main", "--repo", "REPO", "--repo", "REPO"]],
    ["a value missing at the end", ["--repo", "REPO", "--folder", "offices/web", "--range", "main~1..main", "--subject"]],
    ["--repo without its value", ["--folder", "offices/web", "--subject", "web", "--range", "main~1..main", "--repo"]],
    ["an unknown option", ["--folder", "offices/web", "--subject", "web", "--range", "main~1..main", "--repo", "REPO", "--verbose"]],
    ["a stray word", ["--folder", "offices/web", "--subject", "web", "--range", "main~1..main", "--repo", "REPO", "extra"]],
    ["a required option left out", ["--folder", "offices/web", "--subject", "web", "--repo", "REPO"]],
  ])("%s", async (_what, words) => {
    const { repo } = everyPlace();
    const ran = await command(
      words.map((word) => (word === "REPO" ? repo : word)),
      repo,
    );

    expect(ran.lines.at(-1), shown(ran)).toBe(USAGE);
    expect(ran.stdout).not.toContain("ADDITIONS_REPORTED");
    expect(ran.code).toBe(2);
  });
});

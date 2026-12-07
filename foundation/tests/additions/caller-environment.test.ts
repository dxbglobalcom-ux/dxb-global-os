import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { movesHistory } from "./fixtures/scenarios.ts";
import { bytesAt, commandWith, withEnvironment } from "./fixtures/the-caller.ts";
import { WEB_HEADER, webText } from "./fixtures/the-office.ts";
import { commitAll, lines, shown, throwaways, write } from "./fixtures/throwaway.ts";

// SPEC §5, "After the blind audit" (T4): git runs in an environment of the command's own, not the
// caller's. Each word below, in the caller's environment, leaves the text exactly what it is without it —
// the text written out — and a trace target is never written. Run as a child process and in the test's
// own process.

const made = throwaways();
afterEach(made.removeAll);

type History = { repo: string; base: string; added: string; text: string };

/** The moves of the shared history and one addition after them: the repository, the range's two ends and the text of base..added. */
function history(): History {
  const repo = made.repository();
  const { base, moves } = movesHistory(repo);
  write(repo, "tools/new.ts", "export const added = true;\n");
  const added = commitAll(repo, "one addition");
  const text = lines(
    WEB_HEADER,
    `range ${base}..${added} commits=2`,
    "inside folder=2 chain=0",
    "outside 5",
    `outside "lib/a/whole.ts" deleted@${moves}`,
    `outside "lib/b/whole.ts" added@${moves}`,
    `outside "shared/moved-out.ts" added@${moves}`,
    `outside "tools/moved-in.ts" deleted@${moves}`,
    `outside "tools/new.ts" added@${added}`,
    "generated 0",
    "ADDITIONS_REPORTED outside=5 generated=0",
  );
  return { repo, base, added, text };
}

/** A caller's environment, and the file a trace in it would be written to. */
type Caller = { env: Record<string, string>; traceTarget?: string };

const traceTo = (word: string): Caller => {
  const target = join(made.directory(), "trace");
  return { env: { [word]: target }, traceTarget: target };
};

const CALLERS: [string, (h: History) => Caller][] = [
  [
    "GIT_GRAFT_FILE naming a file that makes from a descendant of to",
    (h) => {
      const grafts = join(made.directory(), "grafts");
      writeFileSync(grafts, `${h.base} ${h.added}\n`);
      return { env: { GIT_GRAFT_FILE: grafts } };
    },
  ],
  [
    "GIT_SHALLOW_FILE naming a file that makes to a shallow boundary",
    (h) => {
      const shallow = join(made.directory(), "shallow");
      writeFileSync(shallow, `${h.added}\n`);
      return { env: { GIT_SHALLOW_FILE: shallow } };
    },
  ],
  [
    "GIT_DIR naming another repository",
    () => {
      const other = made.repository();
      write(other, "elsewhere.md", "another history\n");
      commitAll(other, "another base");
      return { env: { GIT_DIR: join(other, ".git") } };
    },
  ],
  ["GIT_CONFIG_COUNT=bad", () => ({ env: { GIT_CONFIG_COUNT: "bad" } })],
  [
    "GIT_CONFIG_COUNT=1 turning rename detection on with diff.renames=copies",
    () => ({ env: { GIT_CONFIG_COUNT: "1", GIT_CONFIG_KEY_0: "diff.renames", GIT_CONFIG_VALUE_0: "copies" } }),
  ],
  ["GIT_TRACE naming a file", () => traceTo("GIT_TRACE")],
  ["GIT_TRACE2 naming a file", () => traceTo("GIT_TRACE2")],
  ["GIT_TRACE2_EVENT naming a file", () => traceTo("GIT_TRACE2_EVENT")],
];

describe("the command run as a child process, the caller's word in its environment", () => {
  it.each(CALLERS)("%s: the same text, and nothing written at a trace target", async (_what, callerOf) => {
    const h = history();
    const caller = callerOf(h);
    const ran = await commandWith(
      caller.env,
      ["--folder", "offices/web", "--subject", "web", "--range", `${h.base}..${h.added}`, "--repo", h.repo],
      made.directory(),
    );

    expect(ran.stdout, shown(ran)).toBe(h.text);
    expect(ran.code).toBe(0);
    if (caller.traceTarget !== undefined) expect(bytesAt(caller.traceTarget), "bytes at the trace target").toBe(0);
  });
});

describe("reportOf called in the test's own process, the caller's word set around the call", () => {
  it.each(CALLERS)("%s: the same text, and nothing written at a trace target", (_what, callerOf) => {
    const h = history();
    const caller = callerOf(h);
    const text = withEnvironment(caller.env, () => webText(h.repo, `${h.base}..${h.added}`));

    expect(text).toBe(h.text);
    if (caller.traceTarget !== undefined) expect(bytesAt(caller.traceTarget), "bytes at the trace target").toBe(0);
  });

  it("every word set for a call is put back as it was after it", () => {
    const h = history();
    const before = process.env.GIT_TRACE;
    withEnvironment({ GIT_TRACE: "0" }, () => webText(h.repo, `${h.base}..${h.added}`));
    expect(process.env.GIT_TRACE).toBe(before);
  });
});

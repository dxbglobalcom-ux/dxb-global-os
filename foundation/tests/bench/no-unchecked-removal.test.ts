import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { everyTestFile, makesAnInstance, testsRoot, uncheckedRemovalsIn } from "./fixtures/unchecked-removals.ts";

// SPEC 13b §6.3.3 (d): no file under foundation/tests holds the unchecked form of a module's removal — a case reads
// the files and names any that does (fixtures/unchecked-removals.ts says the forms). The reader is seen to work
// first, on texts written here, each with the offences it must name; then it reads the tree.

const lines = (...text: string[]): string => text.join("\n");

const AFTER_ALL = "an afterAll that does not end by removeTheInstanceAndProveItGone or destroyInstance";
const unseen = (removal: string, how: string): string => `${removal} whose failure is not seen: ${how}`;
const NO_AFTER_ALL = "a module that makes an instance holds no afterAll";
const THROWN_AWAY = "neither awaited nor returned";

/** What the reader is given, the name of the file it is told it reads, and every offence it must name. */
const PLANTED: [string, string, string, string[]][] = [
  [
    "the form the sixteen held",
    "a-module.test.ts",
    lines(
      'describe("a module", () => {',
      "  afterAll(async () => {",
      '    await command("down", DESTROY_MS).catch(() => undefined);',
      "  }, DESTROY_MS + 10_000);",
      '  step("fresh", MAKE_MS, async () => {',
      '    await command("fresh", MAKE_MS);',
      "  });",
      "});",
    ),
    [`2 ${AFTER_ALL}`, `3 ${unseen('command("down")', ".catch(…)")}`],
  ],
  [
    "the same respelled: other quotes, spaces, another bound, the catch on a line of its own",
    "a-module.test.ts",
    lines(
      "afterAll(async()=>{ await command( 'down' , 5_000 )",
      "    .catch(() => {}) })",
      "it(`fresh`, async () => { await command(`fresh`, 1) })",
    ),
    [`1 ${AFTER_ALL}`, `1 ${unseen('command("down")', ".catch(…)")}`],
  ],
  [
    "a removal's rejection taken by then's second handler, further down its chain",
    "fixture.ts",
    lines('await command("down", 1).then((said) => said).then(undefined, () => undefined);'),
    [`1 ${unseen('command("down")', ".then(…, …)")}`],
  ],
  [
    "a removal's rejection taken by a catch after a finally",
    "fixture.ts",
    lines("await destroyInstance(lock).finally(() => lock.release()).catch(() => undefined);"),
    [`1 ${unseen("destroyInstance", ".catch(…)")}`],
  ],
  ["a removal under void", "fixture.ts", lines('void command("down", 1);'), [`1 ${unseen('command("down")', "void")}`]],
  [
    "a removal in a try whose catch does nothing",
    "fixture.ts",
    lines("try {", '  await (command("down", 1));', "} catch {", "  // nothing", "}"),
    [`2 ${unseen('command("down")', "a catch that does nothing")}`],
  ],
  [
    "the helper itself swallowed, in the afterAll of a module that makes an instance",
    "a-module.test.ts",
    lines(
      "afterAll(async () => {",
      "  await removeTheInstanceAndProveItGone(DESTROY_MS).catch(() => undefined);",
      "}, DESTROY_MS);",
      'it("fresh", async () => { expect((await command("fresh", 1)).code).toBe(0); });',
    ),
    [`2 ${unseen("removeTheInstanceAndProveItGone", ".catch(…)")}`],
  ],
  [
    "an afterAll that removes another way, checked or not, in a module that makes an instance by up",
    "a-module.test.ts",
    lines(
      "afterAll(async () => {",
      '  expect((await command("down", DESTROY_MS)).lastLine).toBe("INSTANCE_DOWN");',
      "});",
      'it("up", async () => { await command("up", 1); });',
    ),
    [`1 ${AFTER_ALL}`],
  ],
  [
    "two afterAlls in a module that makes an instance after a signal, one of them without the helper",
    "a-module.test.ts",
    lines(
      "afterAll(async () => { await removeTheInstanceAndProveItGone(DESTROY_MS); });",
      "afterAll(() => rmSync(scratch, { recursive: true, force: true }));",
      'it("killed", async () => { await upSignalledOnceAContainerShows("SIGKILL", 1); });',
    ),
    [`2 ${AFTER_ALL}`],
  ],
  [
    "a module that makes an instance and holds no afterAll",
    "a-module.test.ts",
    lines('it("fresh", async () => {', '  await command("fresh", 1);', "});"),
    ["2 a module that makes an instance holds no afterAll"],
  ],
  [
    "the checked form: the helper in the afterAll, under a try with a finally, and the module's own down checked",
    "a-module.test.ts",
    lines(
      "afterAll(async () => {",
      "  try {",
      "    await removeTheInstanceAndProveItGone(DESTROY_MS);",
      "  } finally {",
      "    removeTheChainRoots();",
      "  }",
      "}, DESTROY_MS + PROVED_GONE_MS);",
      'step("fresh", MAKE_MS, async () => { expect((await command("fresh", MAKE_MS)).code).toBe(0); });',
      'step("down", DESTROY_MS, async () => { expect((await command("down", DESTROY_MS)).lastLine).toBe("INSTANCE_DOWN"); });',
    ),
    [],
  ],
  [
    "a module that makes no instance, with an afterAll of its own",
    "a-module.test.ts",
    lines("afterAll(() => rmSync(scratch, { recursive: true, force: true }));", 'it("status", async () => { await command("status", 1); });'),
    [],
  ],
  // SPEC §9.3 item 2: the two more makers, the in-process modules' own checked removal, and the helper's call thrown away.
  [
    "an instance made in the module's own process by makeInstance, and no afterAll",
    "a-module.test.ts",
    lines("beforeAll(async () => {", "  lock = acquireHostLock();", "  await makeInstance(lock);", "});", 'it("works", () => {});'),
    [`3 ${NO_AFTER_ALL}`],
  ],
  [
    "makeInstance in a module whose afterAll removes nothing",
    "a-module.test.ts",
    lines("beforeAll(async () => { await makeInstance(lock); });", "afterAll(() => lock?.release());"),
    [`2 ${AFTER_ALL}`],
  ],
  [
    "makeInstance in a module whose afterAll awaits destroyInstance under its own host lock — the in-process modules' checked removal (SPEC 13b §6.3.2)",
    "a-module.test.ts",
    lines(
      "beforeAll(async () => { if (madeHere) await makeInstance(lock); });",
      "afterAll(async () => {",
      "  try {",
      "    if (lock !== undefined && madeHere) await destroyInstance(lock);",
      "  } finally {",
      "    lock?.release();",
      "  }",
      "}, DESTROY_MS);",
    ),
    [],
  ],
  [
    "the bench command taken by theBenchCommand, in a module with no afterAll",
    "a-module.test.ts",
    lines('it("runs", async () => {', "  const run = theBenchCommand();", '  await run(world, "proof");', "});"),
    [`2 ${NO_AFTER_ALL}`],
  ],
  [
    "the bench command taken by theBenchCommand, in a module whose afterAll ends by the helper",
    "a-module.test.ts",
    lines("afterAll(async () => { await removeTheInstanceAndProveItGone(DESTROY_MS); }, DESTROY_MS);", 'it("runs", async () => { await theBenchCommand()(world, "proof"); });'),
    [],
  ],
  [
    "the helper called in the afterAll and thrown away — neither awaited nor returned",
    "a-module.test.ts",
    lines("afterAll(async () => {", "  removeTheInstanceAndProveItGone(DESTROY_MS);", "});", 'it("fresh", async () => { await command("fresh", 1); });'),
    [`2 ${unseen("removeTheInstanceAndProveItGone", THROWN_AWAY)}`],
  ],
  [
    "the helper thrown away at the end of its chain, and behind a condition",
    "fixture.ts",
    lines("removeTheInstanceAndProveItGone(1).then((said) => said).finally(() => undefined);", "madeHere && removeTheInstanceAndProveItGone(1);", "madeHere ? removeTheInstanceAndProveItGone(1) : undefined;"),
    [`1 ${unseen("removeTheInstanceAndProveItGone", THROWN_AWAY)}`, `2 ${unseen("removeTheInstanceAndProveItGone", THROWN_AWAY)}`, `3 ${unseen("removeTheInstanceAndProveItGone", THROWN_AWAY)}`],
  ],
  [
    "destroyInstance thrown away in the afterAll of a module that makes in its own process",
    "a-module.test.ts",
    lines("beforeAll(async () => { await makeInstance(lock); });", "afterAll(() => {", "  destroyInstance(lock);", "});"),
    [`3 ${unseen("destroyInstance", THROWN_AWAY)}`],
  ],
  [
    "the helper's promise returned — by an arrow's body, by a return, awaited at the end of its chain",
    "a-module.test.ts",
    lines(
      "afterAll(() => removeTheInstanceAndProveItGone(DESTROY_MS), DESTROY_MS);",
      "afterAll(async () => { return removeTheInstanceAndProveItGone(DESTROY_MS); });",
      "afterAll(async () => { await removeTheInstanceAndProveItGone(DESTROY_MS).finally(() => removeTheChainRoots()); });",
      'it("fresh", async () => { await command("fresh", 1); });',
    ),
    [],
  ],
  [
    "what it does not follow, as its header says: the helper's promise kept in a variable — not judged, whatever is done with it after",
    "a-module.test.ts",
    lines("afterAll(async () => {", "  const removed = removeTheInstanceAndProveItGone(DESTROY_MS);", "  await removed;", "});", 'it("fresh", async () => { await command("fresh", 1); });'),
    [],
  ],
  [
    "the form only mentioned — in comments and in texts — by a file that makes no instance",
    "a-module.test.ts",
    lines(
      '// the old form: await command("down", DESTROY_MS).catch(() => undefined);',
      '/* afterAll(async () => { await command("fresh", 1); }) */',
      "const said = 'await command(\"down\", DESTROY_MS).catch(() => undefined);';",
      'it("reads", () => { expect(said).toContain("catch"); });',
    ),
    [],
  ],
];

describe("piece 13b — no module leaves its removal unchecked (SPEC 13b §6.3.3 d)", () => {
  it.each(PLANTED)("the reader is seen to work first — %s", (_what, fileName, text, offences) => {
    expect(uncheckedRemovalsIn(fileName, text)).toEqual(offences);
  });

  it("no file under foundation/tests holds the unchecked form — every file there read, every module that makes an instance among those found to", () => {
    const files = everyTestFile();
    const textOf = (file: string): string => readFileSync(join(testsRoot, file), "utf8");
    const offences = files.flatMap((file) => uncheckedRemovalsIn(file, textOf(file)).map((offence) => `${file}:${offence}`));
    expect(offences).toEqual([]);
    // Not a vacuous pass: the files read are the tree's, and each module known to make an instance is found to.
    expect(files.filter((file) => makesAnInstance(file, textOf(file)))).toEqual(
      expect.arrayContaining([
        "bench/instance-unfinished.test.ts",
        "bench/instance.test.ts",
        "bench/planted-on-the-logins.test.ts",
        "bench/planted-on-the-make.test.ts",
        "broadcast/delivery-on-a-fresh-instance.test.ts",
        "broadcast/the-door-on-a-fresh-instance.test.ts",
        "clock/on-a-fresh-instance.test.ts",
        "clock/on-a-platform-closed-to-public.test.ts",
        "liveness/on-a-fresh-instance.test.ts",
        "outside/on-a-fresh-instance.test.ts",
        "outside/the-third-file-on-a-fresh-instance.test.ts",
        "roles/on-a-fresh-instance.test.ts",
        "separation/the-attempts-on-a-fresh-instance.test.ts",
        "separation/the-text-on-a-fresh-instance.test.ts",
        "separation/the-third-file-on-a-fresh-instance.test.ts",
        "snapshot/a-file-left-out.test.ts",
        "snapshot/on-a-fresh-instance.test.ts",
        "upgrade/clean.test.ts",
        "upgrade/upgraded.test.ts",
        // SPEC §9.3 item 2: made in the module's own process, and by the bench command.
        "chain/on-the-bench.test.ts",
        "passes/on-the-bench.test.ts",
        "bench-command/the-proof-on-a-real-instance.test.ts",
      ]),
    );
  });
});

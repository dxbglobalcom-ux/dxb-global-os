import { it, expect } from "vitest";
import { RUNTIME_OPTIONS, HANDS, tight } from "./fixtures/contract.ts";
import { version } from "./fixtures/installed.ts";
import { diagnostics, fixed, given, optionNames } from "./fixtures/table.ts";
import { limit } from "./fixtures/limits.ts";

function expectedPolicy() {
  return Object.fromEntries(optionNames().map(k => [k, given.includes(k) ? "given" : fixed.includes(k) ? "fixed" : "refused"]));
}

it("S Wall SDK, complete table and a compiler rejection naming the removed option", { timeout: limit.event }, () => {
  expect(version).toBe("0.3.337");
  const policy = expectedPolicy();
  expect(diagnostics(policy)).toEqual([]);
  const { sandbox, ...short } = policy;
  expect(sandbox).toBe("refused");
  expect(diagnostics(short).join(" ")).toMatch(/missing.*sandbox|sandbox.*missing/);
});

it("S Wall assigns a policy to every installed option", { timeout: limit.event }, () => {
  const policy = expectedPolicy();
  expect(RUNTIME_OPTIONS).toStrictEqual(policy);
});

it("H Exactly four hands with machine reach", () => {
  expect(HANDS).toStrictEqual({ shell: "machine", read: "machine", write: "machine", edit: "machine" });
});

const found = { variables: ["HOME", "LANG", "PATH", "PWD", "SHLVL", "TMPDIR", "_"], networks: ["lo"],
  processes: 0, capabilities: "0000000000000000", userSpace: false, filtered: true, confined: true,
  outside: false, folder: true };
const wrong = { variables: [[...found.variables, "EXTRA"], found.variables.slice(1), [...found.variables].reverse()],
  networks: [[], ["lo", "eth0"]], processes: [1, -1], capabilities: ["", "00010", "0x0"],
  userSpace: [true], filtered: [false], confined: [false], outside: [true], folder: [false] };

it("O Self-check accepts both room shapes and reports every missing finding in order", () => {
  expect(tight(found)).toEqual([]);
  expect(tight({ ...found, folder: null })).toEqual([]);
  expect(tight({})).toEqual(Object.keys(found));
});
for (const [field, values] of Object.entries(wrong)) {
  it("O Self-check isolates " + field, () => {
    const absent: Record<string, unknown> = { ...found };
    delete absent[field];
    expect(tight(absent)).toEqual([field]);
    for (const value of [...values, {}, undefined, "false", ...(field === "folder" ? [] : [null])]) {
      expect(tight({ ...found, [field]: value }), JSON.stringify(value)).toEqual([field]);
    }
  });
}

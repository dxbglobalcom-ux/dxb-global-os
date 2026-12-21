import { execFileSync } from "node:child_process";
import { expect, it } from "vitest";

it("checks independent proposal and question recall against synthetic committed records", () => {
  const script = "tools/tests/hooks/dxb-construction-recall.test.py";
  expect(() => execFileSync("python3", ["-B", script], { stdio: "pipe" })).not.toThrow();
}, 20_000);

it("checks the committed job reports as a source of the same recall", () => {
  const script = "tools/tests/hooks/dxb-construction-recall-reports.test.py";
  expect(() => execFileSync("python3", ["-B", script], { stdio: "pipe" })).not.toThrow();
}, 20_000);

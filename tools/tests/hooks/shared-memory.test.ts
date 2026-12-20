import { execFileSync } from "node:child_process";
import { it } from "vitest";

it("checks read-only archive recall for both clients on synthetic fixtures", () => {
  execFileSync("python3", ["-B", "tools/tests/hooks/dxb-shared-memory.test.py"], { stdio: "pipe" });
}, 15_000);

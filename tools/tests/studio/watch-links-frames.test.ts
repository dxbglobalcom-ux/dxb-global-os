// dxb-watch-links frames.sh — two runs on the same video within one clock second must each keep
// their own contact sheet. A fake `date` pins the second, so the collision is certain, not timing luck.
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const FRAMES = join(dirname(fileURLToPath(import.meta.url)), "../../../.claude/skills/dxb-watch-links/frames.sh");
const tmp = mkdtempSync(join(tmpdir(), "watch-links-frames-"));

beforeAll(() => {
  const made = spawnSync("ffmpeg", ["-v", "error", "-f", "lavfi", "-i", "testsrc=duration=3:size=320x240:rate=10", join(tmp, "v.mp4")]);
  expect(made.status).toBe(0);
  mkdirSync(join(tmp, "bin"));
  writeFileSync(join(tmp, "bin", "date"), "#!/bin/sh\necho 1700000000\n");
  chmodSync(join(tmp, "bin", "date"), 0o755);
});
afterAll(() => rmSync(tmp, { recursive: true, force: true }));

function frames(...secs: string[]): string {
  const r = spawnSync("bash", [FRAMES, join(tmp, "job"), join(tmp, "v.mp4"), ...secs], {
    encoding: "utf8",
    env: { ...process.env, PATH: `${join(tmp, "bin")}:${process.env.PATH}` },
  });
  expect(r.status).toBe(0);
  const sheets = r.stdout.split("\n").filter((l) => l.startsWith("SHEET "));
  expect(sheets).toHaveLength(1);
  return sheets[0].slice("SHEET ".length);
}

describe("frames.sh", () => {
  it("gives each run in the same second its own sheet", () => {
    const first = frames("1", "2");
    const second = frames("0.5", "2.5");
    expect(second).not.toBe(first);
    for (const sheet of [first, second]) {
      expect(existsSync(sheet)).toBe(true);
      expect(statSync(sheet).size).toBeGreaterThan(0);
      expect([...readFileSync(sheet).subarray(0, 2)]).toEqual([0xff, 0xd8]);
    }
  });
});

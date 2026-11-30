// THE RIGHT TOOLS, AND ONLY THEM (2026-12-01). His words that night: the lead picks the tools the question
// needs ("benim Google haritalarda ne işim var bu soruda?"), Exa is set aside but not deleted ("Belki ona
// kredi yükleriz ileride"), and a key is never shown. These cases drive the real sweep.sh (dry: nothing is
// fired), mcpx.sh against a stand-in curl, and probe.sh — no call leaves the machine, and every key is fake.

import { spawnSync } from "node:child_process";
import { chmodSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

const SCRIPTS = resolve(__dirname, "../../../.claude/skills/dxb-research/scripts");
const KEY = "tvly-not-a-real-value-0123456789";

let dir: string;
beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), "right-tools-"));
  mkdirSync(join(dir, "home", ".config", "dxb"), { recursive: true });
});
afterEach(() => rmSync(dir, { recursive: true, force: true }));

/** the channels a dry sweep would fire, with the home it is given (no key files unless written there) */
function dry(...args: string[]) {
  const out = join(dir, "run");
  const r = spawnSync("bash", [join(SCRIPTS, "sweep.sh"), "outlet bags resale", out, ...args, "--dry"], {
    encoding: "utf8",
    env: { ...process.env, HOME: join(dir, "home") },
  });
  let fired: string[] = [];
  try {
    fired = readFileSync(join(out, ".queries"), "utf8").split("\n").filter(Boolean).map((l) => l.split("\t")[0]);
  } catch { /* nothing written */ }
  return { rc: r.status, err: r.stderr, fired };
}

describe("sweep.sh — the channels fit the question", () => {
  it("a sales question opens no science archive, no map and no Exa", () => {
    const r = dry("--set", "pazar");
    expect(r.rc).toBe(0);
    expect(r.fired).toContain("reddit");
    expect(r.fired).toContain("instagram");
    for (const c of ["arxiv", "crossref", "openalex", "exa", "github-trending"]) expect(r.fired).not.toContain(c);
  }, 60_000);

  it("without their key files the three free tiers are not burnt; with one, it fires", () => {
    expect(dry("--set", "pazar").fired).not.toContain("tavily");
    writeFileSync(join(dir, "home", ".config", "dxb", "tavily.env"), `TAVILY_API_KEY=${KEY}\n`);
    expect(dry("--set", "pazar").fired).toContain("tavily");
  }, 60_000);

  it("--with brings Exa back past any set; --skip always wins over --only", () => {
    expect(dry("--set", "bilim", "--with", "exa").fired).toContain("exa");
    const r = dry("--only", "exa,parallel", "--skip", "exa");
    expect(r.fired).toEqual(["parallel"]);
  }, 60_000);

  it("a name that is no channel, or a choice that leaves nothing, is an error", () => {
    expect(dry("--only", "duckducko").rc).toBe(2);
    expect(dry("--only", "exa", "--skip", "exa").rc).toBe(2);
  }, 60_000);
});

describe("mcpx.sh — Exa aside, keys never shown", () => {
  beforeEach(() => {
    // the stand-in keeps its argv and every `-H @file` it was pointed at, and answers FAKE_BODY
    writeFileSync(
      join(dir, "curl"),
      `#!/usr/bin/env python3
import os, sys
here = os.path.dirname(os.path.abspath(sys.argv[0]))
open(here + "/argv", "w").write("\\n".join(sys.argv[1:]))
open(here + "/headers", "w").write("".join(open(a[1:]).read() for a in sys.argv[1:] if a.startswith("@")))
sys.stdout.write(os.environ.get("FAKE_BODY", ""))
`,
    );
    chmodSync(join(dir, "curl"), 0o755);
  });
  const mcpx = (door: string, env: Record<string, string> = {}) =>
    spawnSync("bash", [join(SCRIPTS, "mcpx.sh"), door, "outlet bags", "3"], {
      encoding: "utf8",
      env: { ...process.env, PATH: `${dir}:${process.env.PATH}`, DXB_KEY_DIR: join(dir, "keys"), ...env },
    });

  it("Exa is refused before any call unless DXB_EXA_ON=1", () => {
    const r = mcpx("exa");
    expect(r.status).toBe(1);
    expect(r.stdout).toContain("(aside)");
    expect(() => readFileSync(join(dir, "argv"))).toThrow();
  });

  it("a wired key goes as a header file, and a provider echoing it back is scrubbed", () => {
    mkdirSync(join(dir, "keys"));
    writeFileSync(join(dir, "keys", "tavily.env"), `TAVILY_API_KEY=${KEY}\n`);
    const body = JSON.stringify({ jsonrpc: "2.0", id: 1, error: { code: 401, message: `invalid key ${KEY}` } });
    const r = mcpx("tavily", { FAKE_BODY: body });
    expect(r.status).toBe(1);
    expect(readFileSync(join(dir, "argv"), "utf8")).not.toContain(KEY);
    expect(readFileSync(join(dir, "headers"), "utf8")).toContain(`Authorization: Bearer ${KEY}`);
    expect(r.stdout + r.stderr).not.toContain(KEY);
    expect(r.stdout).toContain("[anahtar]");
  });
});

describe("probe.sh — a free tier without a key is not spent to be probed", () => {
  it("reads ASIDE and sends nothing", () => {
    const r = spawnSync("bash", [join(SCRIPTS, "probe.sh"), "tavily", "firecrawl", "youcom"], {
      encoding: "utf8",
      env: { ...process.env, DXB_KEY_DIR: join(dir, "nokeys") },
    });
    for (const c of ["tavily", "firecrawl", "youcom"]) expect(r.stdout).toMatch(new RegExp(`${c}\\s+ASIDE`));
  });
});

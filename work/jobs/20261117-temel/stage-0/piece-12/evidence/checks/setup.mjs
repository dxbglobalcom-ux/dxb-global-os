// Builds the scratch layouts the checks drive, all under this directory:
//   runs/old/seat   — the seat's sources at commit 1e223568 (read with `git show`, nothing in the repository changed)
//   runs/new/seat   — the working tree's foundation/seat/src, copied
//   runs/*-short    — the same two with the trial's time cut from 150 s to 3 s (one line, found exactly once)
// Each is <variant>/seat/{package.json, src/*.ts, node_modules -> ../../../fake-modules}: the fake runtime stands in
// for @anthropic-ai/claude-agent-sdk, zod is the real one. fake-bin/git stands in for git (a fixed revision, a clean
// tree; FAKE_GIT=fail makes it fail).
// node /tmp/claude-1000/s/373196566674/scratchpad/seat-fixes/setup.mjs
import { execFileSync } from "node:child_process";
import { chmodSync, cpSync, existsSync, mkdirSync, readFileSync, readdirSync, realpathSync, symlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const BASE = "/tmp/claude-1000/s/373196566674/scratchpad/seat-fixes";
const REPOSITORY = "/home/dxb/DxB Global OS";
const COMMIT = "1e223568";
const OLD_FILES = ["commands.ts", "disk.ts", "door.ts", "finding.ts", "gate.ts", "index.ts", "options.ts", "receipt.ts", "session.ts", "the-trial.ts", "trial.ts", "usage.ts"];
const TIME_LINE = "const TIME_ALLOWED_MS = 150_000;";

const sdk = join(BASE, "fake-modules/@anthropic-ai/claude-agent-sdk");
mkdirSync(sdk, { recursive: true });
cpSync(join(BASE, "fake-sdk.mjs"), join(sdk, "index.mjs"));
writeFileSync(join(sdk, "package.json"), `${JSON.stringify({ name: "@anthropic-ai/claude-agent-sdk", version: "0.0.0-fake", type: "module", exports: { ".": "./index.mjs" } }, null, 1)}\n`);
if (!existsSync(join(BASE, "fake-modules/zod"))) symlinkSync(realpathSync(join(REPOSITORY, "foundation/seat/node_modules/zod")), join(BASE, "fake-modules/zod"));

mkdirSync(join(BASE, "fake-bin"), { recursive: true });
writeFileSync(
  join(BASE, "fake-bin/git"),
  '#!/bin/sh\n# A stand-in for git in the scratch drives.\nif [ "$FAKE_GIT" = "fail" ]; then echo "fatal: not a git repository (fake)" >&2; exit 128; fi\ncase "$*" in\n  *rev-parse*) echo 0123456789abcdef0123456789abcdef01234567 ;;\nesac\n',
);
chmodSync(join(BASE, "fake-bin/git"), 0o755);
mkdirSync(join(BASE, "tmp"), { recursive: true });

function layout(variant, sources) {
  const seat = join(BASE, "runs", variant, "seat");
  mkdirSync(join(seat, "src"), { recursive: true });
  writeFileSync(join(seat, "package.json"), '{ "name": "@dxb-foundation/seat", "private": true, "type": "module" }\n');
  if (!existsSync(join(seat, "node_modules"))) symlinkSync(join(BASE, "fake-modules"), join(seat, "node_modules"));
  for (const [file, text] of Object.entries(sources)) writeFileSync(join(seat, "src", file), text);
  console.log(`${variant}: ${Object.keys(sources).length} files in ${join(seat, "src")}`);
}

function shortened(sources) {
  const text = sources["trial.ts"];
  if (text.split(TIME_LINE).length !== 2) throw new Error(`trial.ts does not hold "${TIME_LINE}" exactly once`);
  return { ...sources, "trial.ts": text.replace(TIME_LINE, "const TIME_ALLOWED_MS = 3_000;") };
}

const old = Object.fromEntries(OLD_FILES.map((file) => [file, execFileSync("git", ["-C", REPOSITORY, "show", `${COMMIT}:foundation/seat/src/${file}`], { encoding: "utf8" })]));
const SOURCE = join(REPOSITORY, "foundation/seat/src");
const now = Object.fromEntries(readdirSync(SOURCE).filter((file) => file.endsWith(".ts")).map((file) => [file, readFileSync(join(SOURCE, file), "utf8")]));
layout("old", old);
layout("new", now);
layout("old-short", shortened(old));
layout("new-short", shortened(now));

import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { readFileSync } from "node:fs";

const fromWall = createRequire(createRequire(import.meta.url).resolve("@dxb-foundation/wall"));
export const entry = fromWall.resolve("@anthropic-ai/claude-agent-sdk");
export const sdkDir = dirname(entry);
export const version: string = JSON.parse(readFileSync(join(sdkDir, "package.json"), "utf8")).version;
